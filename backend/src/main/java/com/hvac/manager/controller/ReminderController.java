package com.hvac.manager.controller;

import com.hvac.manager.config.AuthenticatedUser;
import com.hvac.manager.dto.response.ExpiringWarrantyResponse;
import com.hvac.manager.dto.response.MaintenanceReminderResponse;
import com.hvac.manager.service.ReminderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/reminders")
public class ReminderController {

    private final ReminderService reminderService;

    public ReminderController(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @GetMapping("/maintenance")
    public ResponseEntity<List<MaintenanceReminderResponse>> maintenance(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(defaultValue = "3") int months
    ) {
        return ResponseEntity.ok(reminderService.getMaintenanceReminders(currentUser.shopId(), months));
    }

    @GetMapping("/expiring-warranty")
    public ResponseEntity<List<ExpiringWarrantyResponse>> expiringWarranty(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(defaultValue = "7") int days
    ) {
        return ResponseEntity.ok(reminderService.getExpiringWarranties(currentUser.shopId(), days));
    }
}
