package com.hvac.manager.dto.request;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record AppointmentRequest(
        @NotNull(message = "Khách hàng không được để trống")
        Long customerId,

        Long handledBy,

        @NotNull(message = "Thời gian hẹn không được để trống")
        LocalDateTime scheduledAt,

        String quoteNote
) {
}
