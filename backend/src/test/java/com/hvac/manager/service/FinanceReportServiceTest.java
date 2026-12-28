package com.hvac.manager.service;

import com.hvac.manager.dto.response.FinanceReportResponse;
import com.hvac.manager.model.Invoice;
import com.hvac.manager.model.OperatingExpense;
import com.hvac.manager.model.RepairOrder;
import com.hvac.manager.model.RepairOrderItem;
import com.hvac.manager.repository.InvoiceRepository;
import com.hvac.manager.repository.OperatingExpenseRepository;
import com.hvac.manager.repository.RepairOrderItemRepository;
import com.hvac.manager.repository.RepairOrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FinanceReportServiceTest {

    @Mock
    private RepairOrderRepository repairOrderRepository;

    @Mock
    private RepairOrderItemRepository repairOrderItemRepository;

    @Mock
    private InvoiceRepository invoiceRepository;

    @Mock
    private OperatingExpenseRepository operatingExpenseRepository;

    private FinanceReportService financeReportService;

    @BeforeEach
    void setUp() {
        financeReportService = new FinanceReportService(
                repairOrderRepository,
                repairOrderItemRepository,
                invoiceRepository,
                operatingExpenseRepository
        );
    }

    @Test
    void getFinanceReport_calculatesRevenueCogsExpensesNetProfitAndDebtCorrectly() {
        LocalDate from = LocalDate.of(2026, 12, 1);
        LocalDate to = LocalDate.of(2026, 12, 31);

        RepairOrder order1 = RepairOrder.builder().id(1L).shopId(1L).totalAmount(new BigDecimal("800000.00")).status("COMPLETED").build();
        RepairOrder order2 = RepairOrder.builder().id(2L).shopId(1L).totalAmount(new BigDecimal("450000.00")).status("COMPLETED").build();

        // COGS: 2.5 * 100,000 + 1.0 * 150,000 = 250,000 + 150,000 = 400,000.00
        RepairOrderItem item1 = RepairOrderItem.builder().orderId(1L).qty(new BigDecimal("2.500")).unitCostSnapshot(new BigDecimal("100000.00")).build();
        RepairOrderItem item2 = RepairOrderItem.builder().orderId(2L).qty(new BigDecimal("1.000")).unitCostSnapshot(new BigDecimal("150000.00")).build();

        Invoice invPeriod = Invoice.builder().id(10L).shopId(1L).totalAmount(new BigDecimal("1000000.00")).paidAmount(new BigDecimal("400000.00")).status("PARTIAL").build();
        Invoice invUnpaid = Invoice.builder().id(11L).shopId(1L).totalAmount(new BigDecimal("500000.00")).paidAmount(BigDecimal.ZERO).status("UNPAID").build();

        OperatingExpense exp1 = OperatingExpense.builder().id(20L).shopId(1L).title("Xăng xe").amount(new BigDecimal("200000.00")).expenseDate(LocalDate.of(2026, 12, 10)).build();
        OperatingExpense exp2 = OperatingExpense.builder().id(21L).shopId(1L).title("Vật tư lẻ ngoài").amount(new BigDecimal("150000.00")).expenseDate(LocalDate.of(2026, 12, 15)).build();

        when(repairOrderRepository.findActiveOrdersInPeriod(eq(1L), any(), any())).thenReturn(List.of(order1, order2));
        when(repairOrderItemRepository.findByOrderIdIn(List.of(1L, 2L))).thenReturn(List.of(item1, item2));
        when(invoiceRepository.findByShopIdAndCreatedAtBetween(eq(1L), any(), any())).thenReturn(List.of(invPeriod));
        when(operatingExpenseRepository.findByShopIdAndExpenseDateBetweenOrderByExpenseDateDesc(1L, from, to))
                .thenReturn(List.of(exp1, exp2));
        when(invoiceRepository.findByShopIdAndStatusIn(eq(1L), anyCollection())).thenReturn(List.of(invPeriod, invUnpaid));

        FinanceReportResponse report = financeReportService.getFinanceReport(1L, from, to);

        // repairOrderRevenue = 1,250,000; invoiceRevenue = 1,000,000 -> totalRevenue = 2,250,000
        // materialCostOfGoods = 400,000; operatingExpenses = 350,000
        // netProfit = 2,250,000 - 400,000 - 350,000 = 1,500,000
        // totalDebt = (1,000,000 - 400,000) + (500,000 - 0) = 1,100,000
        assertThat(report.repairOrderRevenue()).isEqualByComparingTo("1250000.00");
        assertThat(report.invoiceRevenue()).isEqualByComparingTo("1000000.00");
        assertThat(report.totalRevenue()).isEqualByComparingTo("2250000.00");
        assertThat(report.materialCostOfGoods()).isEqualByComparingTo("400000.00");
        assertThat(report.operatingExpenses()).isEqualByComparingTo("350000.00");
        assertThat(report.netProfit()).isEqualByComparingTo("1500000.00");
        assertThat(report.totalDebt()).isEqualByComparingTo("1100000.00");
    }
}
