package com.hvac.manager.controller;

import com.hvac.manager.dto.response.StaticErrorCodeResponse;
import com.hvac.manager.service.ErrorCodeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/error-codes")
public class ErrorCodeController {

    private final ErrorCodeService errorCodeService;

    public ErrorCodeController(ErrorCodeService errorCodeService) {
        this.errorCodeService = errorCodeService;
    }

    @GetMapping
    public ResponseEntity<List<StaticErrorCodeResponse>> search(
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String keyword
    ) {
        return ResponseEntity.ok(errorCodeService.search(brand, keyword));
    }
}
