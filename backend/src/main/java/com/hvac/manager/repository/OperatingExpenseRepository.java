package com.hvac.manager.repository;

import com.hvac.manager.model.OperatingExpense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface OperatingExpenseRepository extends JpaRepository<OperatingExpense, Long> {
    List<OperatingExpense> findByShopIdAndExpenseDateBetweenOrderByExpenseDateDesc(
            Long shopId, LocalDate from, LocalDate to
    );
    Optional<OperatingExpense> findByIdAndShopId(Long id, Long shopId);
}
