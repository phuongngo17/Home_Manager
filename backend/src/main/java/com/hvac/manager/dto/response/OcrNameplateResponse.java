package com.hvac.manager.dto.response;

public record OcrNameplateResponse(
        String brand,
        String model,
        String btu,
        String gasType,
        String confidenceNote,
        String mode
) {
}
