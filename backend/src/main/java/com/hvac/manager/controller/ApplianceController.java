package com.hvac.manager.controller;

import com.hvac.manager.config.AuthenticatedUser;
import com.hvac.manager.dto.request.ApplianceRequest;
import com.hvac.manager.dto.response.ApplianceQrLookupResponse;
import com.hvac.manager.dto.response.ApplianceResponse;
import com.hvac.manager.dto.response.RepairOrderResponse;
import com.hvac.manager.service.ApplianceService;
import com.hvac.manager.service.RepairOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appliances")
public class ApplianceController {

    private final ApplianceService applianceService;
    private final RepairOrderService repairOrderService;

    public ApplianceController(ApplianceService applianceService, RepairOrderService repairOrderService) {
        this.applianceService = applianceService;
        this.repairOrderService = repairOrderService;
    }

    @PostMapping
    public ResponseEntity<ApplianceResponse> create(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody ApplianceRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applianceService.create(currentUser.shopId(), request));
    }

    @GetMapping("/by-qr/{qrCode}")
    public ResponseEntity<ApplianceQrLookupResponse> lookupByQr(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable String qrCode
    ) {
        return ResponseEntity.ok(applianceService.lookupByQrCode(currentUser.shopId(), qrCode));
    }

    @GetMapping("/{applianceId}/repair-history")
    public ResponseEntity<List<RepairOrderResponse>> getRepairHistory(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long applianceId
    ) {
        return ResponseEntity.ok(repairOrderService.getRepairHistoryByAppliance(currentUser.shopId(), applianceId));
    }
}
