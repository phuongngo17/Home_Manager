package com.hvac.manager.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record InvoiceItemRequest(
        @NotBlank(message = "Mô tả hạng mục không được để trống")
        @Size(max = 255, message = "Mô tả hạng mục tối đa 255 ký tự")
        String description,

        @NotNull(message = "Số lượng không được để trống")
        @DecimalMin(value = "0.001", message = "Số lượng phải lớn hơn 0")
        BigDecimal qty,

        @Size(max = 30, message = "Đơn vị tính tối đa 30 ký tự")
        String unit,

        @NotNull(message = "Đơn giá không được để trống")
        @DecimalMin(value = "0.00", message = "Đơn giá không được âm")
        BigDecimal unitPrice
) {
}
