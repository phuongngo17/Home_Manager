package com.hvac.manager.repository;

import com.hvac.manager.model.Shop;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ShopRepository extends JpaRepository<Shop, Long> {
    Optional<Shop> findByIdAndIsActiveTrue(Long id);
}
