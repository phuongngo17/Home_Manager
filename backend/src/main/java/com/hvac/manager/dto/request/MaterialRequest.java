package com.hvac.manager.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record MaterialRequest(
        @NotBlank(message = "Tên vật tư không được để trống")
        @Size(max = 150, message = "Tên vật tư tối đa 150 ký tự")
        String name,

        @NotBlank(message = "Đơn vị tính không được để trống")
        @Size(max = 30, message = "Đơn vị tính tối đa 30 ký tự")
        String unit,

        @DecimalMin(value = "0.000", message = "Số lượng tồn kho không được âm")
        BigDecimal stockQty,

        @DecimalMin(value = "0.000", message = "Mức tồn tối thiểu không được âm")
        BigDecimal minStock,

        @DecimalMin(value = "0.00", message = "Giá vốn bình quân không được âm")
        BigDecimal avgCost,

        @DecimalMin(value = "0.00", message = "Giá bán mặc định không được âm")
        BigDecimal defaultSalePrice
) {
}
