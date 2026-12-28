package com.hvac.manager.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record RepairOrderItemRequest(
        @NotNull(message = "Mã vật tư không được để trống")
        Long materialId,

        @NotNull(message = "Số lượng vật tư không được để trống")
        @DecimalMin(value = "0.001", message = "Số lượng vật tư phải lớn hơn 0")
        BigDecimal qty,

        @DecimalMin(value = "0.00", message = "Đơn giá bán không được âm")
        BigDecimal unitPrice,

        @Min(value = 0, message = "Số tháng bảo hành không được âm")
        Integer warrantyMonths
) {
}
