package com.hvac.manager.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;

public record RepairOrderPaymentRequest(
        @NotNull(message = "Số tiền thanh toán không được để trống")
        @DecimalMin(value = "0.01", message = "Số tiền thanh toán phải lớn hơn 0")
        BigDecimal amount,

        @NotBlank(message = "Phương thức thanh toán không được để trống")
        @Pattern(regexp = "^(CASH|TRANSFER)$", message = "Phương thức thanh toán chỉ chấp nhận CASH hoặc TRANSFER")
        String paymentMethod
) {
}
