package com.hvac.manager.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record OperatingExpenseRequest(
        @NotBlank(message = "Tên khoản chi không được để trống")
        @Size(max = 150, message = "Tên khoản chi tối đa 150 ký tự")
        String title,

        @NotNull(message = "Số tiền chi không được để trống")
        @DecimalMin(value = "0.00", message = "Số tiền chi không được âm")
        BigDecimal amount,

        @NotNull(message = "Ngày chi không được để trống")
        LocalDate expenseDate,

        String note
) {
}
