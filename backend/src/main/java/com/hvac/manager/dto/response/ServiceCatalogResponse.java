package com.hvac.manager.dto.response;

import com.hvac.manager.model.ServiceCatalog;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ServiceCatalogResponse(
        Long id,
        Long shopId,
        String name,
        String unit,
        BigDecimal defaultPrice,
        Boolean isActive,
        LocalDateTime createdAt
) {
    public static ServiceCatalogResponse from(ServiceCatalog s) {
        return new ServiceCatalogResponse(
                s.getId(),
                s.getShopId(),
                s.getName(),
                s.getUnit(),
                s.getDefaultPrice(),
                s.getIsActive(),
                s.getCreatedAt()
        );
    }
}
