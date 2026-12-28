package com.hvac.manager.repository;

import com.hvac.manager.model.RepairOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface RepairOrderRepository extends JpaRepository<RepairOrder, Long> {
    List<RepairOrder> findByShopIdOrderByCreatedAtDesc(Long shopId);
    List<RepairOrder> findByShopIdAndApplianceIdOrderByCreatedAtDesc(Long shopId, Long applianceId);
    Optional<RepairOrder> findByIdAndShopId(Long id, Long shopId);
    Optional<RepairOrder> findByWarrantyUuid(String warrantyUuid);

    @Query("""
            SELECT r FROM RepairOrder r
            WHERE r.shopId = :shopId
              AND r.status <> 'CANCELLED'
              AND r.createdAt >= :from
              AND r.createdAt <= :to
            ORDER BY r.createdAt DESC
            """)
    List<RepairOrder> findActiveOrdersInPeriod(
            @Param("shopId") Long shopId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to
    );

    @Query("""
            SELECT r FROM RepairOrder r
            WHERE r.shopId = :shopId
              AND r.status <> 'CANCELLED'
            ORDER BY r.createdAt DESC
            """)
    List<RepairOrder> findAllActiveByShopId(@Param("shopId") Long shopId);
}
