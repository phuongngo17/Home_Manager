package com.hvac.manager.service;

import com.hvac.manager.dto.response.FinanceReportResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.model.Invoice;
import com.hvac.manager.model.OperatingExpense;
import com.hvac.manager.model.RepairOrder;
import com.hvac.manager.model.RepairOrderItem;
import com.hvac.manager.repository.InvoiceRepository;
import com.hvac.manager.repository.OperatingExpenseRepository;
import com.hvac.manager.repository.RepairOrderItemRepository;
import com.hvac.manager.repository.RepairOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class FinanceReportService {

    private static final List<String> UNPAID_INVOICE_STATUSES = List.of("UNPAID", "PARTIAL");

    private final RepairOrderRepository repairOrderRepository;
    private final RepairOrderItemRepository repairOrderItemRepository;
    private final InvoiceRepository invoiceRepository;
    private final OperatingExpenseRepository operatingExpenseRepository;

    public FinanceReportService(
            RepairOrderRepository repairOrderRepository,
            RepairOrderItemRepository repairOrderItemRepository,
            InvoiceRepository invoiceRepository,
            OperatingExpenseRepository operatingExpenseRepository
    ) {
        this.repairOrderRepository = repairOrderRepository;
        this.repairOrderItemRepository = repairOrderItemRepository;
        this.invoiceRepository = invoiceRepository;
        this.operatingExpenseRepository = operatingExpenseRepository;
    }

    @Transactional(readOnly = true)
    public FinanceReportResponse getFinanceReport(Long shopId, LocalDate from, LocalDate to) {
        LocalDate effectiveTo = to != null ? to : LocalDate.now();
        LocalDate effectiveFrom = from != null ? from : effectiveTo.withDayOfMonth(1);
        if (effectiveFrom.isAfter(effectiveTo)) {
            throw new BusinessException("Ngày bắt đầu không được lớn hơn ngày kết thúc");
        }

        LocalDateTime fromDateTime = effectiveFrom.atStartOfDay();
        LocalDateTime toDateTime = effectiveTo.atTime(LocalTime.MAX);

        // 1. Doanh thu & giá vốn từ phiếu sửa chữa không hủy
        List<RepairOrder> activeOrders = repairOrderRepository.findActiveOrdersInPeriod(shopId, fromDateTime, toDateTime);
        BigDecimal repairOrderRevenue = activeOrders.stream()
                .map(RepairOrder::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal materialCostOfGoods = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        if (!activeOrders.isEmpty()) {
            List<Long> orderIds = activeOrders.stream().map(RepairOrder::getId).toList();
            List<RepairOrderItem> items = repairOrderItemRepository.findByOrderIdIn(orderIds);
            materialCostOfGoods = items.stream()
                    .map(item -> item.getQty().multiply(item.getUnitCostSnapshot()).setScale(2, RoundingMode.HALF_UP))
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .setScale(2, RoundingMode.HALF_UP);
        }

        // 2. Doanh thu từ hóa đơn / bảng kê dịch vụ trong kỳ
        List<Invoice> periodInvoices = invoiceRepository.findByShopIdAndCreatedAtBetween(shopId, fromDateTime, toDateTime);
        BigDecimal invoiceRevenue = periodInvoices.stream()
                .map(Invoice::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal totalRevenue = repairOrderRevenue.add(invoiceRevenue).setScale(2, RoundingMode.HALF_UP);

        // 3. Chi phí vận hành trong kỳ
        List<OperatingExpense> expenses = operatingExpenseRepository
                .findByShopIdAndExpenseDateBetweenOrderByExpenseDateDesc(shopId, effectiveFrom, effectiveTo);
        BigDecimal operatingExpenses = expenses.stream()
                .map(OperatingExpense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        // 4. Lãi ròng
        BigDecimal netProfit = totalRevenue
                .subtract(materialCostOfGoods)
                .subtract(operatingExpenses)
                .setScale(2, RoundingMode.HALF_UP);

        // 5. Tổng công nợ hiện tại (hóa đơn UNPAID / PARTIAL)
        List<Invoice> unpaidInvoices = invoiceRepository.findByShopIdAndStatusIn(shopId, UNPAID_INVOICE_STATUSES);
        BigDecimal totalDebt = unpaidInvoices.stream()
                .map(inv -> {
                    BigDecimal rem = inv.getTotalAmount().subtract(inv.getPaidAmount());
                    return rem.compareTo(BigDecimal.ZERO) > 0 ? rem : BigDecimal.ZERO;
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        return new FinanceReportResponse(
                effectiveFrom,
                effectiveTo,
                repairOrderRevenue,
                invoiceRevenue,
                totalRevenue,
                materialCostOfGoods,
                operatingExpenses,
                netProfit,
                totalDebt
        );
    }
}
