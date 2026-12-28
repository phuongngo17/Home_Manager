package com.hvac.manager.controller;

import com.hvac.manager.dto.response.PublicWarrantyResponse;
import com.hvac.manager.service.PublicWarrantyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/warranty")
public class PublicWarrantyController {

    private final PublicWarrantyService publicWarrantyService;

    public PublicWarrantyController(PublicWarrantyService publicWarrantyService) {
        this.publicWarrantyService = publicWarrantyService;
    }

    @GetMapping("/{warrantyUuid}")
    public ResponseEntity<PublicWarrantyResponse> lookup(@PathVariable String warrantyUuid) {
        return ResponseEntity.ok(publicWarrantyService.lookupByUuid(warrantyUuid));
    }
}
