package com.hvac.manager.dto.response;

import com.hvac.manager.model.Appliance;

import java.time.LocalDateTime;

public record ApplianceResponse(
        Long id,
        Long shopId,
        Long customerId,
        String qrCode,
        String type,
        String brand,
        String model,
        String btu,
        String gasType,
        String location,
        String photoUrl,
        LocalDateTime createdAt
) {
    public static ApplianceResponse from(Appliance a) {
        return new ApplianceResponse(
                a.getId(),
                a.getShopId(),
                a.getCustomerId(),
                a.getQrCode(),
                a.getType(),
                a.getBrand(),
                a.getModel(),
                a.getBtu(),
                a.getGasType(),
                a.getLocation(),
                a.getPhotoUrl(),
                a.getCreatedAt()
        );
    }
}
