package com.hvac.manager.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;

public record ZaloDraftRequest(
        @NotBlank(message = "Loại tin nhắn không được để trống")
        @Pattern(
                regexp = "^(QUOTE|MAINTENANCE_REMINDER|WARRANTY_THANKS)$",
                message = "Loại tin nhắn chỉ chấp nhận QUOTE, MAINTENANCE_REMINDER hoặc WARRANTY_THANKS"
        )
        String type,

        @NotBlank(message = "Tên khách hàng không được để trống")
        String customerName,

        String applianceName,

        BigDecimal amount,

        String warrantyLink
) {
}
