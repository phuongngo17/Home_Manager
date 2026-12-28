package com.hvac.manager.controller;

import com.hvac.manager.config.AuthenticatedUser;
import com.hvac.manager.dto.request.ServiceCatalogRequest;
import com.hvac.manager.dto.response.ServiceCatalogResponse;
import com.hvac.manager.service.ServiceCatalogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServiceCatalogController {

    private final ServiceCatalogService serviceCatalogService;

    public ServiceCatalogController(ServiceCatalogService serviceCatalogService) {
        this.serviceCatalogService = serviceCatalogService;
    }

    @GetMapping
    public ResponseEntity<List<ServiceCatalogResponse>> list(@AuthenticationPrincipal AuthenticatedUser currentUser) {
        return ResponseEntity.ok(serviceCatalogService.listActive(currentUser.shopId()));
    }

    @PostMapping
    public ResponseEntity<ServiceCatalogResponse> create(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody ServiceCatalogRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(serviceCatalogService.create(currentUser.shopId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServiceCatalogResponse> update(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id,
            @Valid @RequestBody ServiceCatalogRequest request
    ) {
        return ResponseEntity.ok(serviceCatalogService.update(currentUser.shopId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> softDelete(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long id
    ) {
        serviceCatalogService.softDelete(currentUser.shopId(), id);
        return ResponseEntity.noContent().build();
    }
}
