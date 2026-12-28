package com.hvac.manager.service;

import com.hvac.manager.dto.request.InvoiceItemRequest;
import com.hvac.manager.dto.request.InvoicePaymentRequest;
import com.hvac.manager.dto.request.InvoiceRequest;
import com.hvac.manager.dto.response.InvoiceItemResponse;
import com.hvac.manager.dto.response.InvoiceResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.Customer;
import com.hvac.manager.model.Invoice;
import com.hvac.manager.model.InvoiceItem;
import com.hvac.manager.repository.CustomerRepository;
import com.hvac.manager.repository.InvoiceItemRepository;
import com.hvac.manager.repository.InvoiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
public class InvoiceService {

    private static final Set<String> VALID_STATUSES = Set.of("UNPAID", "PARTIAL", "PAID");

    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository invoiceItemRepository;
    private final CustomerRepository customerRepository;

    public InvoiceService(
            InvoiceRepository invoiceRepository,
            InvoiceItemRepository invoiceItemRepository,
            CustomerRepository customerRepository
    ) {
        this.invoiceRepository = invoiceRepository;
        this.invoiceItemRepository = invoiceItemRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> list(Long shopId, String status, Long customerId) {
        String normalizedStatus = (status == null || status.isBlank()) ? null : status.trim().toUpperCase();
        if (normalizedStatus != null && !VALID_STATUSES.contains(normalizedStatus)) {
            throw new BusinessException("Trạng thái hóa đơn không hợp lệ (UNPAID, PARTIAL, PAID)");
        }
        return invoiceRepository.search(shopId, normalizedStatus, customerId)
                .stream()
                .map(inv -> {
                    String customerName = customerRepository.findByIdAndShopId(inv.getCustomerId(), shopId)
                            .map(Customer::getName)
                            .orElse("");
                    List<InvoiceItemResponse> items = invoiceItemRepository.findByInvoiceId(inv.getId())
                            .stream()
                            .map(InvoiceItemResponse::from)
                            .toList();
                    return InvoiceResponse.from(inv, customerName, items);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getById(Long shopId, Long id) {
        Invoice invoice = invoiceRepository.findByIdAndShopId(id, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn"));
        String customerName = customerRepository.findByIdAndShopId(invoice.getCustomerId(), shopId)
                .map(Customer::getName)
                .orElse("");
        List<InvoiceItemResponse> items = invoiceItemRepository.findByInvoiceId(invoice.getId())
                .stream()
                .map(InvoiceItemResponse::from)
                .toList();
        return InvoiceResponse.from(invoice, customerName, items);
    }

    @Transactional
    public InvoiceResponse create(Long shopId, InvoiceRequest request) {
        Customer customer = customerRepository.findByIdAndShopId(request.customerId(), shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng"));

        BigDecimal totalAmount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        List<InvoiceItem> preparedItems = new ArrayList<>();

        for (InvoiceItemRequest itemReq : request.items()) {
            BigDecimal qty = itemReq.qty().setScale(3, RoundingMode.HALF_UP);
            BigDecimal unitPrice = itemReq.unitPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = qty.multiply(unitPrice).setScale(2, RoundingMode.HALF_UP);
            totalAmount = totalAmount.add(lineTotal).setScale(2, RoundingMode.HALF_UP);

            preparedItems.add(InvoiceItem.builder()
                    .description(itemReq.description().trim())
                    .qty(qty)
                    .unit(itemReq.unit() != null ? itemReq.unit().trim() : null)
                    .unitPrice(unitPrice)
                    .lineTotal(lineTotal)
                    .build());
        }

        BigDecimal paidAmount = (request.paidAmount() != null ? request.paidAmount() : BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);
        if (paidAmount.compareTo(totalAmount) > 0) {
            throw new BusinessException("Số tiền đã thanh toán không được vượt quá tổng tiền hóa đơn");
        }

        String status = deriveStatus(totalAmount, paidAmount);
        String invoiceCode = generateInvoiceCode(shopId);

        Invoice invoice = Invoice.builder()
                .shopId(shopId)
                .invoiceCode(invoiceCode)
                .customerId(customer.getId())
                .totalAmount(totalAmount)
                .paidAmount(paidAmount)
                .status(status)
                .dueDate(request.dueDate())
                .note(request.note())
                .build();

        Invoice savedInvoice = invoiceRepository.save(invoice);

        List<InvoiceItemResponse> savedItems = new ArrayList<>();
        for (InvoiceItem item : preparedItems) {
            item.setInvoiceId(savedInvoice.getId());
            savedItems.add(InvoiceItemResponse.from(invoiceItemRepository.save(item)));
        }

        return InvoiceResponse.from(savedInvoice, customer.getName(), savedItems);
    }

    @Transactional
    public InvoiceResponse recordPayment(Long shopId, Long id, InvoicePaymentRequest request) {
        Invoice invoice = invoiceRepository.findByIdAndShopId(id, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hóa đơn"));

        BigDecimal amount = request.amount().setScale(2, RoundingMode.HALF_UP);
        BigDecimal newPaid = invoice.getPaidAmount().add(amount).setScale(2, RoundingMode.HALF_UP);
        if (newPaid.compareTo(invoice.getTotalAmount()) > 0) {
            throw new BusinessException("Số tiền thanh toán vượt quá tổng tiền hóa đơn");
        }

        invoice.setPaidAmount(newPaid);
        invoice.setStatus(deriveStatus(invoice.getTotalAmount(), newPaid));
        Invoice saved = invoiceRepository.save(invoice);

        String customerName = customerRepository.findByIdAndShopId(saved.getCustomerId(), shopId)
                .map(Customer::getName)
                .orElse("");
        List<InvoiceItemResponse> items = invoiceItemRepository.findByInvoiceId(saved.getId())
                .stream()
                .map(InvoiceItemResponse::from)
                .toList();

        return InvoiceResponse.from(saved, customerName, items);
    }

    private String deriveStatus(BigDecimal totalAmount, BigDecimal paidAmount) {
        if (totalAmount.compareTo(BigDecimal.ZERO) == 0 || paidAmount.compareTo(totalAmount) == 0) {
            return "PAID";
        }
        if (paidAmount.compareTo(BigDecimal.ZERO) == 0) {
            return "UNPAID";
        }
        return "PARTIAL";
    }

    private String generateInvoiceCode(Long shopId) {
        String prefix = "HD-" + Year.now().getValue() + "-";
        long seq = invoiceRepository.countByShopIdAndInvoiceCodeStartingWith(shopId, prefix) + 1;
        String candidate = prefix + String.format("%03d", seq);
        while (invoiceRepository.findByInvoiceCode(candidate).isPresent()) {
            seq++;
            candidate = prefix + String.format("%03d", seq);
        }
        return candidate;
    }
}
