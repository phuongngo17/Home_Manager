package com.hvac.manager.controller;

import com.hvac.manager.config.AuthenticatedUser;
import com.hvac.manager.dto.request.InvoicePaymentRequest;
import com.hvac.manager.dto.request.InvoiceRequest;
import com.hvac.manager.dto.response.InvoiceResponse;
import com.hvac.manager.service.InvoiceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @GetMapping
    public ResponseEntity<List<InvoiceResponse>> list(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long customerId
    ) {
        return ResponseEntity.ok(invoiceService.list(currentUser.shopId(), status, customerId));
    }

    @PostMapping
    public ResponseEntity<InvoiceResponse> create(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody InvoiceRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(invoiceService.create(currentUser.shopId(), request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InvoiceResponse> getById(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(invoiceService.getById(currentUser.shopId(), id));
    }

    @PostMapping("/{id}/payments")
    public ResponseEntity<InvoiceResponse> recordPayment(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id,
            @Valid @RequestBody InvoicePaymentRequest request
    ) {
        return ResponseEntity.ok(invoiceService.recordPayment(currentUser.shopId(), id, request));
    }
}
