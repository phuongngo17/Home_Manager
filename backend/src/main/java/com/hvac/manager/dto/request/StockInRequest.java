package com.hvac.manager.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record StockInRequest(
        @NotNull(message = "Số lượng nhập kho không được để trống")
        @DecimalMin(value = "0.001", message = "Số lượng nhập kho phải lớn hơn 0")
        BigDecimal qty,

        @NotNull(message = "Đơn giá nhập không được để trống")
        @DecimalMin(value = "0.00", message = "Đơn giá nhập không được âm")
        BigDecimal unitCost,

        @Size(max = 150, message = "Nhà cung cấp tối đa 150 ký tự")
        String supplier,

        @Size(max = 255, message = "Ghi chú tối đa 255 ký tự")
        String note
) {
}
