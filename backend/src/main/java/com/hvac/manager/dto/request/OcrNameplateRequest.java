package com.hvac.manager.dto.request;

public record OcrNameplateRequest(
        String imageBase64,
        String mimeType,
        String hintText
) {
}
