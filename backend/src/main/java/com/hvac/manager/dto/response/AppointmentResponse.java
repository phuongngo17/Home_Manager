package com.hvac.manager.dto.response;

import com.hvac.manager.model.Appointment;

import java.time.LocalDateTime;

public record AppointmentResponse(
        Long id,
        Long shopId,
        Long customerId,
        String customerName,
        String customerPhone,
        Long handledBy,
        LocalDateTime scheduledAt,
        String status,
        String quoteNote,
        LocalDateTime createdAt
) {
    public static AppointmentResponse from(Appointment a, String customerName, String customerPhone) {
        return new AppointmentResponse(
                a.getId(),
                a.getShopId(),
                a.getCustomerId(),
                customerName,
                customerPhone,
                a.getHandledBy(),
                a.getScheduledAt(),
                a.getStatus(),
                a.getQuoteNote(),
                a.getCreatedAt()
        );
    }
}
