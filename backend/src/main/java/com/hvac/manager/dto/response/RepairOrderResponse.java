package com.hvac.manager.dto.response;

import com.hvac.manager.model.RepairOrder;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record RepairOrderResponse(
        Long id,
        Long shopId,
        Long appointmentId,
        Long applianceId,
        Long handledBy,
        BigDecimal laborFee,
        BigDecimal materialFee,
        BigDecimal extraFee,
        BigDecimal totalAmount,
        BigDecimal paidAmount,
        BigDecimal debtAmount,
        String paymentMethod,
        String status,
        String warrantyUuid,
        LocalDateTime completedAt,
        LocalDateTime createdAt,
        List<RepairOrderItemResponse> items
) {
    public static RepairOrderResponse from(RepairOrder o, List<RepairOrderItemResponse> items) {
        BigDecimal debt = o.getTotalAmount().subtract(o.getPaidAmount());
        return new RepairOrderResponse(
                o.getId(),
                o.getShopId(),
                o.getAppointmentId(),
                o.getApplianceId(),
                o.getHandledBy(),
                o.getLaborFee(),
                o.getMaterialFee(),
                o.getExtraFee(),
                o.getTotalAmount(),
                o.getPaidAmount(),
                debt.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : debt,
                o.getPaymentMethod(),
                o.getStatus(),
                o.getWarrantyUuid(),
                o.getCompletedAt(),
                o.getCreatedAt(),
                items
        );
    }
}
