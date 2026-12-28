package com.hvac.manager.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;

public record FinanceReportResponse(
        LocalDate from,
        LocalDate to,
        BigDecimal repairOrderRevenue,
        BigDecimal invoiceRevenue,
        BigDecimal totalRevenue,
        BigDecimal materialCostOfGoods,
        BigDecimal operatingExpenses,
        BigDecimal netProfit,
        BigDecimal totalDebt
) {
}
