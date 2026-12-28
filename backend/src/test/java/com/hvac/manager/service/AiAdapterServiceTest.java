package com.hvac.manager.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hvac.manager.dto.request.OcrNameplateRequest;
import com.hvac.manager.dto.request.ZaloDraftRequest;
import com.hvac.manager.dto.response.AiUsageTodayResponse;
import com.hvac.manager.dto.response.OcrNameplateResponse;
import com.hvac.manager.dto.response.ZaloDraftResponse;
import com.hvac.manager.model.AiUsageLog;
import com.hvac.manager.repository.AiUsageLogRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiAdapterServiceTest {

    @Mock
    private AiUsageLogRepository aiUsageLogRepository;

    @Mock
    private RestClient aiRestClient;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void ocrNameplate_whenApiKeyBlank_returnsFallbackWithNullFieldsAndLogsUsage() {
        AiAdapterService service = new AiAdapterService(aiUsageLogRepository, aiRestClient, objectMapper, "", "", 50);

        OcrNameplateResponse res = service.ocrNameplate(1L, new OcrNameplateRequest("base64data", "image/jpeg", null));

        assertThat(res.mode()).isEqualTo("FALLBACK");
        assertThat(res.brand()).isNull();
        assertThat(res.model()).isNull();
        assertThat(res.btu()).isNull();
        assertThat(res.gasType()).isNull();
        assertThat(res.confidenceNote()).isNotBlank();

        ArgumentCaptor<AiUsageLog> captor = ArgumentCaptor.forClass(AiUsageLog.class);
        verify(aiUsageLogRepository).save(captor.capture());
        assertThat(captor.getValue().getShopId()).isEqualTo(1L);
        assertThat(captor.getValue().getFeature()).isEqualTo("OCR");
        assertThat(captor.getValue().getStatus()).isEqualTo("FALLBACK");
    }

    @Test
    void zaloDraft_whenApiKeyBlank_returnsVietnameseFallbackTemplateAndLogsUsage() {
        AiAdapterService service = new AiAdapterService(aiUsageLogRepository, aiRestClient, objectMapper, "", "", 50);

        ZaloDraftRequest req = new ZaloDraftRequest(
                "WARRANTY_THANKS",
                "Chị Lan",
                "Điều hòa Daikin 1.5HP",
                new BigDecimal("650000"),
                "https://hvac.local/warranty/abc-123"
        );

        ZaloDraftResponse res = service.draftZaloMessage(1L, req);

        assertThat(res.mode()).isEqualTo("FALLBACK");
        assertThat(res.draftMessage()).contains("Chị Lan");
        assertThat(res.draftMessage()).contains("Điều hòa Daikin 1.5HP");
        assertThat(res.draftMessage()).contains("https://hvac.local/warranty/abc-123");

        ArgumentCaptor<AiUsageLog> captor = ArgumentCaptor.forClass(AiUsageLog.class);
        verify(aiUsageLogRepository).save(captor.capture());
        assertThat(captor.getValue().getFeature()).isEqualTo("ZALO_DRAFT");
        assertThat(captor.getValue().getStatus()).isEqualTo("FALLBACK");
    }

    @Test
    void ocrNameplate_whenDailyQuotaExceeded_returnsFallbackAndLogsUsage() {
        AiAdapterService service = new AiAdapterService(
                aiUsageLogRepository, aiRestClient, objectMapper, "https://example.invalid/ai", "configured-key", 10
        );
        when(aiUsageLogRepository.countByShopIdAndCreatedAtBetween(eq(1L), any(), any())).thenReturn(10L);

        OcrNameplateResponse res = service.ocrNameplate(1L, new OcrNameplateRequest("img", "image/jpeg", null));

        assertThat(res.mode()).isEqualTo("FALLBACK");
        assertThat(res.brand()).isNull();
        verify(aiUsageLogRepository).save(any(AiUsageLog.class));
    }

    @Test
    void getUsageToday_returnsQuotaBreakdown() {
        AiAdapterService service = new AiAdapterService(aiUsageLogRepository, aiRestClient, objectMapper, "", "", 50);
        when(aiUsageLogRepository.countByShopIdAndCreatedAtBetween(eq(1L), any(), any())).thenReturn(12L);

        AiUsageTodayResponse usage = service.getUsageToday(1L);

        assertThat(usage.usedToday()).isEqualTo(12L);
        assertThat(usage.dailyQuota()).isEqualTo(50);
        assertThat(usage.remaining()).isEqualTo(38L);
    }
}
