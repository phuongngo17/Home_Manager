package com.hvac.manager.repository;

import com.hvac.manager.model.RepairOrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface RepairOrderItemRepository extends JpaRepository<RepairOrderItem, Long> {
    List<RepairOrderItem> findByOrderId(Long orderId);
    List<RepairOrderItem> findByOrderIdIn(Collection<Long> orderIds);
}
