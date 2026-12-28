package com.hvac.manager.controller;

import com.hvac.manager.config.AuthenticatedUser;
import com.hvac.manager.dto.request.RepairOrderPaymentRequest;
import com.hvac.manager.dto.request.RepairOrderRequest;
import com.hvac.manager.dto.response.RepairOrderResponse;
import com.hvac.manager.service.RepairOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/repair-orders")
public class RepairOrderController {

    private final RepairOrderService repairOrderService;

    public RepairOrderController(RepairOrderService repairOrderService) {
        this.repairOrderService = repairOrderService;
    }

    @PostMapping
    public ResponseEntity<RepairOrderResponse> create(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody RepairOrderRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(repairOrderService.create(currentUser.shopId(), currentUser.id(), request));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<RepairOrderResponse> cancel(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(repairOrderService.cancel(currentUser.shopId(), id));
    }

    @PostMapping("/{id}/payments")
    public ResponseEntity<RepairOrderResponse> recordPayment(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id,
            @Valid @RequestBody RepairOrderPaymentRequest request
    ) {
        return ResponseEntity.ok(repairOrderService.recordPayment(currentUser.shopId(), id, request));
    }
}
