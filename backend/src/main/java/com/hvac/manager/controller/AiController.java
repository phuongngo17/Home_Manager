package com.hvac.manager.controller;

import com.hvac.manager.config.AuthenticatedUser;
import com.hvac.manager.dto.request.OcrNameplateRequest;
import com.hvac.manager.dto.request.ZaloDraftRequest;
import com.hvac.manager.dto.response.AiUsageTodayResponse;
import com.hvac.manager.dto.response.OcrNameplateResponse;
import com.hvac.manager.dto.response.ZaloDraftResponse;
import com.hvac.manager.service.AiAdapterService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiAdapterService aiAdapterService;

    public AiController(AiAdapterService aiAdapterService) {
        this.aiAdapterService = aiAdapterService;
    }

    @PostMapping("/ocr-nameplate")
    public ResponseEntity<OcrNameplateResponse> ocrNameplate(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestBody(required = false) OcrNameplateRequest request
    ) {
        return ResponseEntity.ok(aiAdapterService.ocrNameplate(currentUser.shopId(), request));
    }

    @PostMapping("/zalo-draft")
    public ResponseEntity<ZaloDraftResponse> zaloDraft(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody ZaloDraftRequest request
    ) {
        return ResponseEntity.ok(aiAdapterService.draftZaloMessage(currentUser.shopId(), request));
    }

    @GetMapping("/usage/today")
    public ResponseEntity<AiUsageTodayResponse> usageToday(
            @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return ResponseEntity.ok(aiAdapterService.getUsageToday(currentUser.shopId()));
    }
}
