package com.hvac.manager.service;

import com.hvac.manager.dto.request.InvoiceItemRequest;
import com.hvac.manager.dto.request.InvoicePaymentRequest;
import com.hvac.manager.dto.request.InvoiceRequest;
import com.hvac.manager.dto.response.InvoiceResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.model.Customer;
import com.hvac.manager.model.Invoice;
import com.hvac.manager.model.InvoiceItem;
import com.hvac.manager.repository.CustomerRepository;
import com.hvac.manager.repository.InvoiceItemRepository;
import com.hvac.manager.repository.InvoiceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InvoiceServiceTest {

    @Mock
    private InvoiceRepository invoiceRepository;

    @Mock
    private InvoiceItemRepository invoiceItemRepository;

    @Mock
    private CustomerRepository customerRepository;

    private InvoiceService invoiceService;

    @BeforeEach
    void setUp() {
        invoiceService = new InvoiceService(invoiceRepository, invoiceItemRepository, customerRepository);
    }

    @Test
    void create_calculatesLineTotalsAndTotalAmountCorrectly() {
        Customer restaurant = Customer.builder()
                .id(5L)
                .shopId(1L)
                .name("Nhà hàng Hải Sản Biển Đông")
                .phone("0909111222")
                .customerType("WHOLESALE")
                .build();

        when(customerRepository.findByIdAndShopId(5L, 1L)).thenReturn(Optional.of(restaurant));
        when(invoiceRepository.countByShopIdAndInvoiceCodeStartingWith(eq(1L), anyString())).thenReturn(0L);
        when(invoiceRepository.findByInvoiceCode(anyString())).thenReturn(Optional.empty());
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(inv -> {
            Invoice saved = inv.getArgument(0);
            saved.setId(50L);
            return saved;
        });
        when(invoiceItemRepository.save(any(InvoiceItem.class))).thenAnswer(inv -> inv.getArgument(0));

        InvoiceRequest req = new InvoiceRequest(
                5L,
                BigDecimal.ZERO,
                LocalDate.now().plusDays(7),
                "Bảo trì định kỳ tháng",
                List.of(
                        new InvoiceItemRequest("Vệ sinh điều hòa âm trần", new BigDecimal("4.000"), "Máy", new BigDecimal("350000.00")),
                        new InvoiceItemRequest("Nạp gas R32", new BigDecimal("1.500"), "kg", new BigDecimal("300000.00"))
                )
        );

        InvoiceResponse res = invoiceService.create(1L, req);

        // 4 * 350,000 + 1.5 * 300,000 = 1,400,000 + 450,000 = 1,850,000.00
        assertThat(res.invoiceCode()).matches("^HD-\\d{4}-001$");
        assertThat(res.totalAmount()).isEqualByComparingTo("1850000.00");
        assertThat(res.paidAmount()).isEqualByComparingTo("0.00");
        assertThat(res.remainingAmount()).isEqualByComparingTo("1850000.00");
        assertThat(res.status()).isEqualTo("UNPAID");
        assertThat(res.items()).hasSize(2);
        assertThat(res.items().get(0).lineTotal()).isEqualByComparingTo("1400000.00");
        assertThat(res.items().get(1).lineTotal()).isEqualByComparingTo("450000.00");
    }

    @Test
    void recordPayment_partialThenFull_transitionsStatusToPartialThenPaid() {
        Invoice invoice = Invoice.builder()
                .id(50L)
                .shopId(1L)
                .invoiceCode("HD-2026-001")
                .customerId(5L)
                .totalAmount(new BigDecimal("1000000.00"))
                .paidAmount(new BigDecimal("0.00"))
                .status("UNPAID")
                .build();

        when(invoiceRepository.findByIdAndShopId(50L, 1L)).thenReturn(Optional.of(invoice));
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(inv -> inv.getArgument(0));
        when(customerRepository.findByIdAndShopId(5L, 1L)).thenReturn(Optional.empty());
        when(invoiceItemRepository.findByInvoiceId(50L)).thenReturn(List.of());

        InvoiceResponse partialRes = invoiceService.recordPayment(1L, 50L, new InvoicePaymentRequest(new BigDecimal("400000.00")));
        assertThat(partialRes.status()).isEqualTo("PARTIAL");
        assertThat(partialRes.paidAmount()).isEqualByComparingTo("400000.00");
        assertThat(partialRes.remainingAmount()).isEqualByComparingTo("600000.00");

        InvoiceResponse paidRes = invoiceService.recordPayment(1L, 50L, new InvoicePaymentRequest(new BigDecimal("600000.00")));
        assertThat(paidRes.status()).isEqualTo("PAID");
        assertThat(paidRes.paidAmount()).isEqualByComparingTo("1000000.00");
        assertThat(paidRes.remainingAmount()).isEqualByComparingTo("0.00");
    }

    @Test
    void recordPayment_exceedingTotalAmount_throwsBusinessException() {
        Invoice invoice = Invoice.builder()
                .id(50L)
                .shopId(1L)
                .invoiceCode("HD-2026-001")
                .customerId(5L)
                .totalAmount(new BigDecimal("500000.00"))
                .paidAmount(new BigDecimal("300000.00"))
                .status("PARTIAL")
                .build();

        when(invoiceRepository.findByIdAndShopId(50L, 1L)).thenReturn(Optional.of(invoice));

        assertThatThrownBy(() -> invoiceService.recordPayment(1L, 50L, new InvoicePaymentRequest(new BigDecimal("250000.00"))))
                .isInstanceOf(BusinessException.class);
    }
}
