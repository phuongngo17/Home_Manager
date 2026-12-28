package com.hvac.manager.controller;

import com.hvac.manager.config.AuthenticatedUser;
import com.hvac.manager.dto.request.MaterialRequest;
import com.hvac.manager.dto.request.StockInRequest;
import com.hvac.manager.dto.response.MaterialResponse;
import com.hvac.manager.dto.response.StockInLogResponse;
import com.hvac.manager.service.MaterialService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materials")
public class MaterialController {

    private final MaterialService materialService;

    public MaterialController(MaterialService materialService) {
        this.materialService = materialService;
    }

    @GetMapping
    public ResponseEntity<List<MaterialResponse>> list(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "false") boolean lowStockOnly
    ) {
        return ResponseEntity.ok(materialService.list(currentUser.shopId(), keyword, lowStockOnly));
    }

    @PostMapping
    public ResponseEntity<MaterialResponse> create(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody MaterialRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(materialService.create(currentUser.shopId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MaterialResponse> update(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id,
            @Valid @RequestBody MaterialRequest request
    ) {
        return ResponseEntity.ok(materialService.update(currentUser.shopId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> softDelete(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id
    ) {
        materialService.softDelete(currentUser.shopId(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/stock-in")
    public ResponseEntity<StockInLogResponse> stockIn(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id,
            @Valid @RequestBody StockInRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(materialService.stockIn(currentUser.shopId(), id, request));
    }
}
