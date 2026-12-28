package com.hvac.manager.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record AppointmentStatusUpdateRequest(
        @NotBlank(message = "Trạng thái không được để trống")
        @Pattern(
                regexp = "^(PENDING_SURVEY|PENDING_QUOTE|WAITING_PARTS|IN_PROGRESS|COMPLETED|CANCELLED)$",
                message = "Trạng thái lịch hẹn không hợp lệ"
        )
        String status,

        String quoteNote
) {
}
