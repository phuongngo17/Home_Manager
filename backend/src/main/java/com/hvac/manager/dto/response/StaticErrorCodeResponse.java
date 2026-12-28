package com.hvac.manager.dto.response;

import com.hvac.manager.model.StaticErrorCode;

public record StaticErrorCodeResponse(
        Long id,
        String brand,
        String code,
        String symptom,
        String cause,
        String checkGuide
) {
    public static StaticErrorCodeResponse from(StaticErrorCode e) {
        return new StaticErrorCodeResponse(
                e.getId(),
                e.getBrand(),
                e.getCode(),
                e.getSymptom(),
                e.getCause(),
                e.getCheckGuide()
        );
    }
}
