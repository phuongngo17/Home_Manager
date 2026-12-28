package com.hvac.manager.service;

import com.hvac.manager.dto.response.StaticErrorCodeResponse;
import com.hvac.manager.repository.StaticErrorCodeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ErrorCodeService {

    private final StaticErrorCodeRepository staticErrorCodeRepository;

    public ErrorCodeService(StaticErrorCodeRepository staticErrorCodeRepository) {
        this.staticErrorCodeRepository = staticErrorCodeRepository;
    }

    @Transactional(readOnly = true)
    public List<StaticErrorCodeResponse> search(String brand, String keyword) {
        String normalizedBrand = (brand == null || brand.isBlank()) ? null : brand.trim();
        String normalizedKeyword = (keyword == null || keyword.isBlank()) ? null : keyword.trim();
        return staticErrorCodeRepository.search(normalizedBrand, normalizedKeyword)
                .stream()
                .map(StaticErrorCodeResponse::from)
                .toList();
    }
}
