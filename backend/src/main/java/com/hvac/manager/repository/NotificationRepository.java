package com.hvac.manager.repository;

import com.hvac.manager.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByShopIdOrderByCreatedAtDesc(Long shopId);
    long countByShopIdAndIsReadFalse(Long shopId);
}
