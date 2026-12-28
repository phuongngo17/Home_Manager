package com.hvac.manager.dto.response;

import com.hvac.manager.model.Invoice;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record InvoiceResponse(
        Long id,
        Long shopId,
        String invoiceCode,
        Long customerId,
        String customerName,
        BigDecimal totalAmount,
        BigDecimal paidAmount,
        BigDecimal remainingAmount,
        String status,
        LocalDate dueDate,
        String note,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<InvoiceItemResponse> items
) {
    public static InvoiceResponse from(Invoice inv, String customerName, List<InvoiceItemResponse> items) {
        BigDecimal remaining = inv.getTotalAmount().subtract(inv.getPaidAmount());
        return new InvoiceResponse(
                inv.getId(),
                inv.getShopId(),
                inv.getInvoiceCode(),
                inv.getCustomerId(),
                customerName,
                inv.getTotalAmount(),
                inv.getPaidAmount(),
                remaining.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : remaining,
                inv.getStatus(),
                inv.getDueDate(),
                inv.getNote(),
                inv.getCreatedAt(),
                inv.getUpdatedAt(),
                items
        );
    }
}
