package com.hvac.manager.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hvac.manager.dto.request.OcrNameplateRequest;
import com.hvac.manager.dto.request.ZaloDraftRequest;
import com.hvac.manager.dto.response.AiUsageTodayResponse;
import com.hvac.manager.dto.response.OcrNameplateResponse;
import com.hvac.manager.dto.response.ZaloDraftResponse;
import com.hvac.manager.model.AiUsageLog;
import com.hvac.manager.repository.AiUsageLogRepository;
import com.hvac.manager.util.OcrJsonParser;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class AiAdapterService {

    private static final Logger log = LoggerFactory.getLogger(AiAdapterService.class);

    private final AiUsageLogRepository aiUsageLogRepository;
    private final RestClient aiRestClient;
    private final ObjectMapper objectMapper;
    private final String aiApiUrl;
    private final String aiApiKey;
    private final int dailyQuota;

    public AiAdapterService(
            AiUsageLogRepository aiUsageLogRepository,
            @Qualifier("aiRestClient") RestClient aiRestClient,
            ObjectMapper objectMapper,
            @Value("${app.ai.api-url:}") String aiApiUrl,
            @Value("${app.ai.api-key:}") String aiApiKey,
            @Value("${app.ai.daily-quota:50}") int dailyQuota
    ) {
        this.aiUsageLogRepository = aiUsageLogRepository;
        this.aiRestClient = aiRestClient;
        this.objectMapper = objectMapper;
        this.aiApiUrl = aiApiUrl != null ? aiApiUrl.trim() : "";
        this.aiApiKey = aiApiKey != null ? aiApiKey.trim() : "";
        this.dailyQuota = Math.max(dailyQuota, 0);
    }

    @Transactional(readOnly = true)
    public AiUsageTodayResponse getUsageToday(Long shopId) {
        long usedToday = countUsedToday(shopId);
        long remaining = Math.max(0L, dailyQuota - usedToday);
        return new AiUsageTodayResponse(usedToday, dailyQuota, remaining);
    }

    @Transactional
    public OcrNameplateResponse ocrNameplate(Long shopId, OcrNameplateRequest request) {
        if (!isAiAvailable(shopId)) {
            recordLog(shopId, "OCR", "FALLBACK");
            return fallbackOcr("AI chưa được cấu hình hoặc đã hết hạn mức ngày. Vui lòng nhập tay thông số tem máy.");
        }

        try {
            String prompt = """
                    Trích xuất thông số tem máy điện lạnh và chỉ trả về JSON hợp lệ theo schema:
                    {"brand": string|null, "model": string|null, "btu": string|null, "gasType": string|null, "confidenceNote": string|null}.
                    Mọi trường không chắc chắn bắt buộc trả về null.
                    """;
            String rawOutput = callExternalAi(prompt, request != null ? request.imageBase64() : null,
                    request != null ? request.mimeType() : null);
            OcrNameplateResponse parsed = OcrJsonParser.parseAiJson(rawOutput, objectMapper);
            recordLog(shopId, "OCR", "SUCCESS");
            return parsed;
        } catch (Exception ex) {
            log.warn("AI OCR nameplate failed/timed out for shopId={}, falling back safely: {}", shopId, ex.getMessage());
            recordLog(shopId, "OCR", "FALLBACK");
            return fallbackOcr("Không thể đọc tự động tem máy (quá thời gian hoặc lỗi kết nối). Vui lòng nhập tay để xác nhận.");
        }
    }

    @Transactional
    public ZaloDraftResponse draftZaloMessage(Long shopId, ZaloDraftRequest request) {
        if (!isAiAvailable(shopId)) {
            recordLog(shopId, "ZALO_DRAFT", "FALLBACK");
            return new ZaloDraftResponse(buildFallbackZaloTemplate(request), "FALLBACK");
        }

        try {
            String prompt = String.format(
                    "Soạn 1 tin nhắn Zalo ngắn gọn, lịch sự bằng tiếng Việt cho tiệm Điện lạnh Gia đình. "
                            + "Loại: %s. Khách hàng: %s. Thiết bị: %s. Số tiền: %s. Link bảo hành: %s. Chỉ trả về nội dung tin nhắn.",
                    request.type(),
                    request.customerName(),
                    request.applianceName() != null ? request.applianceName() : "thiết bị điện lạnh",
                    formatVnd(request.amount()),
                    request.warrantyLink() != null ? request.warrantyLink() : ""
            );
            String rawOutput = callExternalAi(prompt, null, null);
            if (rawOutput == null || rawOutput.isBlank()) {
                recordLog(shopId, "ZALO_DRAFT", "FALLBACK");
                return new ZaloDraftResponse(buildFallbackZaloTemplate(request), "FALLBACK");
            }
            recordLog(shopId, "ZALO_DRAFT", "SUCCESS");
            return new ZaloDraftResponse(rawOutput.trim(), "AI");
        } catch (Exception ex) {
            log.warn("AI Zalo draft failed/timed out for shopId={}, falling back safely: {}", shopId, ex.getMessage());
            recordLog(shopId, "ZALO_DRAFT", "FALLBACK");
            return new ZaloDraftResponse(buildFallbackZaloTemplate(request), "FALLBACK");
        }
    }

    private boolean isAiAvailable(Long shopId) {
        if (aiApiKey.isEmpty() || aiApiUrl.isEmpty() || dailyQuota <= 0) {
            return false;
        }
        return countUsedToday(shopId) < dailyQuota;
    }

    private long countUsedToday(Long shopId) {
        LocalDate today = LocalDate.now();
        return aiUsageLogRepository.countByShopIdAndCreatedAtBetween(
                shopId,
                today.atStartOfDay(),
                today.atTime(LocalTime.MAX)
        );
    }

    private void recordLog(Long shopId, String feature, String status) {
        AiUsageLog usageLog = AiUsageLog.builder()
                .shopId(shopId)
                .feature(feature)
                .status(status)
                .createdAt(LocalDateTime.now())
                .build();
        aiUsageLogRepository.save(usageLog);
    }

    private String callExternalAi(String prompt, String imageBase64, String mimeType) throws Exception {
        List<Map<String, Object>> parts;
        if (imageBase64 != null && !imageBase64.isBlank()) {
            String safeMime = (mimeType != null && !mimeType.isBlank()) ? mimeType : "image/jpeg";
            parts = List.of(
                    Map.of("text", prompt),
                    Map.of("inline_data", Map.of("mime_type", safeMime, "data", imageBase64))
            );
        } else {
            parts = List.of(Map.of("text", prompt));
        }

        Map<String, Object> payload = Map.of(
                "contents", List.of(Map.of("parts", parts))
        );

        String responseBody = aiRestClient.post()
                .uri(aiApiUrl)
                .header("x-goog-api-key", aiApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(String.class);

        if (responseBody == null || responseBody.isBlank()) {
            return null;
        }

        JsonNode root = objectMapper.readTree(responseBody);
        JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
        if (!textNode.isMissingNode() && !textNode.isNull()) {
            return textNode.asText();
        }
        return responseBody;
    }

    private OcrNameplateResponse fallbackOcr(String note) {
        return new OcrNameplateResponse(null, null, null, null, note, "FALLBACK");
    }

    private String buildFallbackZaloTemplate(ZaloDraftRequest req) {
        String customer = req.customerName().trim();
        String appliance = (req.applianceName() != null && !req.applianceName().isBlank())
                ? req.applianceName().trim()
                : "thiết bị điện lạnh";
        String amountText = formatVnd(req.amount());
        String warrantyLink = (req.warrantyLink() != null && !req.warrantyLink().isBlank())
                ? req.warrantyLink().trim()
                : "";

        return switch (req.type().trim().toUpperCase()) {
            case "QUOTE" -> "Chào anh/chị " + customer
                    + ", Điện lạnh Gia đình xin gửi báo giá dự kiến cho " + appliance
                    + (amountText.isEmpty() ? "" : " là " + amountText)
                    + ". Anh/chị xác nhận giúp em để thợ tiến hành nhé. Cảm ơn anh/chị!";
            case "MAINTENANCE_REMINDER" -> "Chào anh/chị " + customer
                    + ", " + appliance + " nhà mình đã đến kỳ vệ sinh bảo dưỡng định kỳ để máy chạy êm và tiết kiệm điện. "
                    + "Anh/chị nhắn lại khung giờ thuận tiện để Điện lạnh Gia đình qua hỗ trợ nhé!";
            case "WARRANTY_THANKS" -> "Cảm ơn anh/chị " + customer
                    + " đã tin tưởng dịch vụ của Điện lạnh Gia đình cho " + appliance + "."
                    + (amountText.isEmpty() ? "" : " Tổng chi phí: " + amountText + ".")
                    + (warrantyLink.isEmpty() ? "" : " Anh/chị có thể tra cứu phiếu bảo hành điện tử tại: " + warrantyLink)
                    + " Cần hỗ trợ anh/chị cứ nhắn trực tiếp Zalo này nhé!";
            default -> "Chào anh/chị " + customer + ", cảm ơn anh/chị đã sử dụng dịch vụ Điện lạnh Gia đình.";
        };
    }

    private String formatVnd(BigDecimal amount) {
        if (amount == null) {
            return "";
        }
        NumberFormat nf = NumberFormat.getNumberInstance(Locale.forLanguageTag("vi-VN"));
        nf.setMaximumFractionDigits(0);
        return nf.format(amount) + "đ";
    }
}
