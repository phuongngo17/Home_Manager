package com.hvac.manager.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record InvoiceRequest(
        @NotNull(message = "Khách hàng không được để trống")
        Long customerId,

        @DecimalMin(value = "0.00", message = "Số tiền đã thanh toán không được âm")
        BigDecimal paidAmount,

        LocalDate dueDate,

        String note,

        @NotEmpty(message = "Hóa đơn phải có ít nhất 1 dòng hạng mục")
        @Valid
        List<InvoiceItemRequest> items
) {
}
