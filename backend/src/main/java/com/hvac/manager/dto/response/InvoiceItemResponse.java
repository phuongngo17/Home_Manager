package com.hvac.manager.dto.response;

import com.hvac.manager.model.InvoiceItem;

import java.math.BigDecimal;

public record InvoiceItemResponse(
        Long id,
        String description,
        BigDecimal qty,
        String unit,
        BigDecimal unitPrice,
        BigDecimal lineTotal
) {
    public static InvoiceItemResponse from(InvoiceItem item) {
        return new InvoiceItemResponse(
                item.getId(),
                item.getDescription(),
                item.getQty(),
                item.getUnit(),
                item.getUnitPrice(),
                item.getLineTotal()
        );
    }
}
