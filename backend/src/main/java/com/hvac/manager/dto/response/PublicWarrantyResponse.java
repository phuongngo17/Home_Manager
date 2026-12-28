package com.hvac.manager.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record PublicWarrantyResponse(
        String warrantyUuid,
        String shopName,
        String shopPhone,
        String customerName,
        String maskedPhone,
        String maskedAddress,
        ApplianceSummary appliance,
        String status,
        BigDecimal totalAmount,
        LocalDateTime completedAt,
        LocalDateTime createdAt,
        List<WarrantyItem> items
) {
    public record ApplianceSummary(
            String type,
            String brand,
            String model,
            String btu,
            String gasType,
            String location
    ) {
    }

    public record WarrantyItem(
            String materialName,
            String unit,
            BigDecimal qty,
            Integer warrantyMonths,
            LocalDate warrantyEndDate,
            boolean isUnderWarranty
    ) {
    }
}
