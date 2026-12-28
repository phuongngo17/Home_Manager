package com.hvac.manager.dto.response;

import com.hvac.manager.model.OperatingExpense;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record OperatingExpenseResponse(
        Long id,
        Long shopId,
        String title,
        BigDecimal amount,
        LocalDate expenseDate,
        String note,
        LocalDateTime createdAt
) {
    public static OperatingExpenseResponse from(OperatingExpense e) {
        return new OperatingExpenseResponse(
                e.getId(),
                e.getShopId(),
                e.getTitle(),
                e.getAmount(),
                e.getExpenseDate(),
                e.getNote(),
                e.getCreatedAt()
        );
    }
}
