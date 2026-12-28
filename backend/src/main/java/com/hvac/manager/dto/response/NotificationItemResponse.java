package com.hvac.manager.dto.response;

import java.time.LocalDateTime;

public record NotificationItemResponse(
        String type,
        String title,
        String message,
        Long referenceId,
        LocalDateTime timestamp
) {
}
