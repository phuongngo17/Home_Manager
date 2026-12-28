package com.hvac.manager.util;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hvac.manager.dto.response.OcrNameplateResponse;

/**
 * Phân tích JSON trả về từ AI OCR tem máy, đảm bảo an toàn và luôn trả null cho các trường không chắc chắn.
 */
public final class OcrJsonParser {

    private OcrJsonParser() {
    }

    public static OcrNameplateResponse parseAiJson(String rawText, ObjectMapper objectMapper) throws Exception {
        if (rawText == null || rawText.isBlank()) {
            throw new IllegalArgumentException("Empty AI response");
        }
        String cleaned = rawText.trim();
        if (cleaned.startsWith("```")) {
            cleaned = cleaned.replaceFirst("^```[a-zA-Z]*\\s*", "");
            cleaned = cleaned.replaceFirst("\\s*```$", "");
        }
        int start = cleaned.indexOf('{');
        int end = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) {
            cleaned = cleaned.substring(start, end + 1);
        }

        JsonNode root = objectMapper.readTree(cleaned);
        return new OcrNameplateResponse(
                nullableText(root, "brand"),
                nullableText(root, "model"),
                nullableText(root, "btu"),
                nullableText(root, "gasType"),
                nullableText(root, "confidenceNote"),
                "AI"
        );
    }

    private static String nullableText(JsonNode node, String field) {
        JsonNode child = node.get(field);
        if (child == null || child.isNull()) {
            return null;
        }
        String text = child.asText("").trim();
        return text.isEmpty() || "null".equalsIgnoreCase(text) || "unknown".equalsIgnoreCase(text) ? null : text;
    }
}
