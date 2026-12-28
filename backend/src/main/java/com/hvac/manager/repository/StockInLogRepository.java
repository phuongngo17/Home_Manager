package com.hvac.manager.repository;

import com.hvac.manager.model.StockInLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StockInLogRepository extends JpaRepository<StockInLog, Long> {
    List<StockInLog> findByShopIdAndMaterialIdOrderByCreatedAtDesc(Long shopId, Long materialId);
}
