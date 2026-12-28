package com.hvac.manager.service;

import com.hvac.manager.dto.request.ServiceCatalogRequest;
import com.hvac.manager.dto.response.ServiceCatalogResponse;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.ServiceCatalog;
import com.hvac.manager.repository.ServiceCatalogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.util.List;

@Service
public class ServiceCatalogService {

    private final ServiceCatalogRepository serviceCatalogRepository;

    public ServiceCatalogService(ServiceCatalogRepository serviceCatalogRepository) {
        this.serviceCatalogRepository = serviceCatalogRepository;
    }

    @Transactional(readOnly = true)
    public List<ServiceCatalogResponse> listActive(Long shopId) {
        return serviceCatalogRepository.findByShopIdAndIsActiveTrueOrderByNameAsc(shopId)
                .stream()
                .map(ServiceCatalogResponse::from)
                .toList();
    }

    @Transactional
    public ServiceCatalogResponse create(Long shopId, ServiceCatalogRequest request) {
        ServiceCatalog entity = ServiceCatalog.builder()
                .shopId(shopId)
                .name(request.name().trim())
                .unit(request.unit().trim())
                .defaultPrice(request.defaultPrice().setScale(2, RoundingMode.HALF_UP))
                .isActive(true)
                .build();
        return ServiceCatalogResponse.from(serviceCatalogRepository.save(entity));
    }

    @Transactional
    public ServiceCatalogResponse update(Long shopId, Long id, ServiceCatalogRequest request) {
        ServiceCatalog entity = serviceCatalogRepository.findByIdAndShopId(id, shopId)
                .filter(s -> Boolean.TRUE.equals(s.getIsActive()))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ"));

        entity.setName(request.name().trim());
        entity.setUnit(request.unit().trim());
        entity.setDefaultPrice(request.defaultPrice().setScale(2, RoundingMode.HALF_UP));

        return ServiceCatalogResponse.from(serviceCatalogRepository.save(entity));
    }

    @Transactional
    public void softDelete(Long shopId, Long id) {
        ServiceCatalog entity = serviceCatalogRepository.findByIdAndShopId(id, shopId)
                .filter(s -> Boolean.TRUE.equals(s.getIsActive()))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy dịch vụ"));
        entity.setIsActive(false);
        serviceCatalogRepository.save(entity);
    }
}
