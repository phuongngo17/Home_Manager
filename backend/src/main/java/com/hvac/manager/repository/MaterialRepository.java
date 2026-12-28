package com.hvac.manager.repository;

import com.hvac.manager.model.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MaterialRepository extends JpaRepository<Material, Long> {
    List<Material> findByShopIdAndIsActiveTrueOrderByNameAsc(Long shopId);
    Optional<Material> findByIdAndShopId(Long id, Long shopId);
    Optional<Material> findByIdAndShopIdAndIsActiveTrue(Long id, Long shopId);

    @Query("""
            SELECT m FROM Material m
            WHERE m.shopId = :shopId
              AND m.isActive = true
              AND (:keyword IS NULL OR LOWER(m.name) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:lowStockOnly = false OR m.stockQty < m.minStock)
            ORDER BY m.name ASC
            """)
    List<Material> searchActive(
            @Param("shopId") Long shopId,
            @Param("keyword") String keyword,
            @Param("lowStockOnly") boolean lowStockOnly
    );

    @Query("""
            SELECT m FROM Material m
            WHERE m.shopId = :shopId
              AND m.isActive = true
              AND m.stockQty < m.minStock
            ORDER BY m.stockQty ASC
            """)
    List<Material> findLowStockActive(@Param("shopId") Long shopId);
}
