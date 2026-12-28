package com.hvac.manager.service;

import com.hvac.manager.dto.response.NotificationItemResponse;
import com.hvac.manager.dto.response.TodayNotificationsResponse;
import com.hvac.manager.model.Appointment;
import com.hvac.manager.model.Customer;
import com.hvac.manager.model.Invoice;
import com.hvac.manager.model.Material;
import com.hvac.manager.repository.AppointmentRepository;
import com.hvac.manager.repository.CustomerRepository;
import com.hvac.manager.repository.InvoiceRepository;
import com.hvac.manager.repository.MaterialRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class NotificationService {

    private static final List<String> EXCLUDED_APPOINTMENT_STATUSES = List.of("COMPLETED", "CANCELLED");
    private static final List<String> UNPAID_INVOICE_STATUSES = List.of("UNPAID", "PARTIAL");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final AppointmentRepository appointmentRepository;
    private final InvoiceRepository invoiceRepository;
    private final MaterialRepository materialRepository;
    private final CustomerRepository customerRepository;

    public NotificationService(
            AppointmentRepository appointmentRepository,
            InvoiceRepository invoiceRepository,
            MaterialRepository materialRepository,
            CustomerRepository customerRepository
    ) {
        this.appointmentRepository = appointmentRepository;
        this.invoiceRepository = invoiceRepository;
        this.materialRepository = materialRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public TodayNotificationsResponse getTodayNotifications(Long shopId) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime oneHourLater = now.plusHours(1);
        LocalDate today = now.toLocalDate();

        List<NotificationItemResponse> items = new ArrayList<>();

        // 1. Ca hẹn sắp tới trong 1 giờ
        List<Appointment> upcomingAppointments = appointmentRepository.findUpcomingInWindow(
                shopId, now, oneHourLater, EXCLUDED_APPOINTMENT_STATUSES
        );
        for (Appointment appt : upcomingAppointments) {
            String customerName = customerRepository.findByIdAndShopId(appt.getCustomerId(), shopId)
                    .map(Customer::getName)
                    .orElse("Khách hàng #" + appt.getCustomerId());
            items.add(new NotificationItemResponse(
                    "APPOINTMENT",
                    "Lịch hẹn sắp tới lúc " + appt.getScheduledAt().format(TIME_FMT),
                    "Khách hàng: " + customerName + (appt.getQuoteNote() != null ? " — " + appt.getQuoteNote() : ""),
                    appt.getId(),
                    appt.getScheduledAt()
            ));
        }

        // 2. Hóa đơn đến hạn hoặc quá hạn chưa thanh toán đủ
        List<Invoice> dueInvoices = invoiceRepository.findDueOrOverdue(shopId, today, UNPAID_INVOICE_STATUSES);
        for (Invoice inv : dueInvoices) {
            String customerName = customerRepository.findByIdAndShopId(inv.getCustomerId(), shopId)
                    .map(Customer::getName)
                    .orElse("Khách hàng #" + inv.getCustomerId());
            BigDecimal remaining = inv.getTotalAmount().subtract(inv.getPaidAmount());
            boolean isOverdue = inv.getDueDate().isBefore(today);
            items.add(new NotificationItemResponse(
                    "DEBT",
                    (isOverdue ? "Hóa đơn quá hạn " : "Hóa đơn đến hạn hôm nay ") + inv.getInvoiceCode(),
                    customerName + " còn nợ " + remaining.stripTrailingZeros().toPlainString() + "đ (hạn " + inv.getDueDate() + ")",
                    inv.getId(),
                    inv.getDueDate().atStartOfDay()
            ));
        }

        // 3. Vật tư tồn kho thấp dưới min_stock
        List<Material> lowStockMaterials = materialRepository.findLowStockActive(shopId);
        for (Material mat : lowStockMaterials) {
            items.add(new NotificationItemResponse(
                    "LOW_STOCK",
                    "Vật tư sắp hết: " + mat.getName(),
                    "Còn " + mat.getStockQty().stripTrailingZeros().toPlainString()
                            + " / định mức tối thiểu " + mat.getMinStock().stripTrailingZeros().toPlainString()
                            + " " + mat.getUnit(),
                    mat.getId(),
                    mat.getUpdatedAt() != null ? mat.getUpdatedAt() : now
            ));
        }

        return new TodayNotificationsResponse(
                items.size(),
                upcomingAppointments.size(),
                dueInvoices.size(),
                lowStockMaterials.size(),
                items
        );
    }
}
