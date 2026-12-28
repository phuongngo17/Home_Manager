package com.hvac.manager.dto.response;

import com.hvac.manager.model.RepairOrderItem;

import java.math.BigDecimal;

public record RepairOrderItemResponse(
        Long id,
        Long materialId,
        String materialName,
        String unit,
        BigDecimal qty,
        BigDecimal unitPrice,
        BigDecimal unitCostSnapshot,
        Integer warrantyMonths
) {
    public static RepairOrderItemResponse from(RepairOrderItem item, String materialName, String unit) {
        return new RepairOrderItemResponse(
                item.getId(),
                item.getMaterialId(),
                materialName,
                unit,
                item.getQty(),
                item.getUnitPrice(),
                item.getUnitCostSnapshot(),
                item.getWarrantyMonths()
        );
    }
}
