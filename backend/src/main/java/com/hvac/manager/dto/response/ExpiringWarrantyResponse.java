package com.hvac.manager.dto.response;

import java.time.LocalDate;

public record ExpiringWarrantyResponse(
        Long orderId,
        String warrantyUuid,
        Long customerId,
        String customerName,
        String customerPhone,
        Long applianceId,
        String applianceName,
        String materialName,
        Integer warrantyMonths,
        LocalDate warrantyEndDate,
        long daysRemaining
) {
}
