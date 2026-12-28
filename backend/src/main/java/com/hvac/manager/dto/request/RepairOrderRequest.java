package com.hvac.manager.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;
import java.util.List;

public record RepairOrderRequest(
        Long appointmentId,
        Long applianceId,

        @DecimalMin(value = "0.00", message = "Tiền công không được âm")
        BigDecimal laborFee,

        @DecimalMin(value = "0.00", message = "Phụ phí không được âm")
        BigDecimal extraFee,

        @DecimalMin(value = "0.00", message = "Số tiền đã thanh toán không được âm")
        BigDecimal paidAmount,

        @Pattern(regexp = "^(CASH|TRANSFER)$", message = "Phương thức thanh toán chỉ chấp nhận CASH hoặc TRANSFER")
        String paymentMethod,

        String status,

        @Valid
        List<RepairOrderItemRequest> items
) {
}
