package com.hvac.manager.dto.response;

import java.time.LocalDate;

public record MaintenanceReminderResponse(
        Long customerId,
        String customerName,
        String customerPhone,
        Long applianceId,
        String applianceName,
        LocalDate lastServiceDate,
        long monthsSinceLastService
) {
}
