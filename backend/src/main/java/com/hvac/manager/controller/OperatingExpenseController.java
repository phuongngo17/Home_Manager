package com.hvac.manager.controller;

import com.hvac.manager.config.AuthenticatedUser;
import com.hvac.manager.dto.request.OperatingExpenseRequest;
import com.hvac.manager.dto.response.OperatingExpenseResponse;
import com.hvac.manager.service.OperatingExpenseService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
public class OperatingExpenseController {

    private final OperatingExpenseService operatingExpenseService;

    public OperatingExpenseController(OperatingExpenseService operatingExpenseService) {
        this.operatingExpenseService = operatingExpenseService;
    }

    @GetMapping
    public ResponseEntity<List<OperatingExpenseResponse>> list(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(operatingExpenseService.list(currentUser.shopId(), from, to));
    }

    @PostMapping
    public ResponseEntity<OperatingExpenseResponse> create(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody OperatingExpenseRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(operatingExpenseService.create(currentUser.shopId(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id
    ) {
        operatingExpenseService.delete(currentUser.shopId(), id);
        return ResponseEntity.noContent().build();
    }
}
