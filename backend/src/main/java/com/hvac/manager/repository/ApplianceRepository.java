package com.hvac.manager.repository;

import com.hvac.manager.model.Appliance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplianceRepository extends JpaRepository<Appliance, Long> {
    List<Appliance> findByShopIdOrderByCreatedAtDesc(Long shopId);
    List<Appliance> findByShopIdAndCustomerIdOrderByCreatedAtDesc(Long shopId, Long customerId);
    Optional<Appliance> findByIdAndShopId(Long id, Long shopId);
    Optional<Appliance> findByQrCode(String qrCode);
    Optional<Appliance> findByQrCodeAndShopId(String qrCode, Long shopId);
}
