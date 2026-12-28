package com.hvac.manager.dto.response;

import com.hvac.manager.model.StockInLog;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record StockInLogResponse(
        Long id,
        Long shopId,
        Long materialId,
        BigDecimal qty,
        BigDecimal unitCost,
        String supplier,
        String note,
        LocalDateTime createdAt,
        MaterialResponse updatedMaterial
) {
    public static StockInLogResponse from(StockInLog log, MaterialResponse updatedMaterial) {
        return new StockInLogResponse(
                log.getId(),
                log.getShopId(),
                log.getMaterialId(),
                log.getQty(),
                log.getUnitCost(),
                log.getSupplier(),
                log.getNote(),
                log.getCreatedAt(),
                updatedMaterial
        );
    }
}
