package com.hvac.manager.dto.response;

import com.hvac.manager.model.Material;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record MaterialResponse(
        Long id,
        Long shopId,
        String name,
        String unit,
        BigDecimal stockQty,
        BigDecimal minStock,
        BigDecimal avgCost,
        BigDecimal defaultSalePrice,
        boolean isLowStock,
        Boolean isActive,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static MaterialResponse from(Material m) {
        boolean lowStock = m.getStockQty() != null && m.getMinStock() != null
                && m.getStockQty().compareTo(m.getMinStock()) < 0;
        return new MaterialResponse(
                m.getId(),
                m.getShopId(),
                m.getName(),
                m.getUnit(),
                m.getStockQty(),
                m.getMinStock(),
                m.getAvgCost(),
                m.getDefaultSalePrice(),
                lowStock,
                m.getIsActive(),
                m.getCreatedAt(),
                m.getUpdatedAt()
        );
    }
}
