package com.hvac.manager.repository;

import com.hvac.manager.model.ServiceCatalog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ServiceCatalogRepository extends JpaRepository<ServiceCatalog, Long> {
    List<ServiceCatalog> findByShopIdAndIsActiveTrueOrderByNameAsc(Long shopId);
    Optional<ServiceCatalog> findByIdAndShopId(Long id, Long shopId);
}
