package com.hvac.manager.repository;

import com.hvac.manager.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByShopIdOrderByCreatedAtDesc(Long shopId);
    Optional<Invoice> findByIdAndShopId(Long id, Long shopId);
    Optional<Invoice> findByInvoiceCode(String invoiceCode);
    long countByShopIdAndInvoiceCodeStartingWith(Long shopId, String prefix);

    @Query("""
            SELECT i FROM Invoice i
            WHERE i.shopId = :shopId
              AND (:status IS NULL OR i.status = :status)
              AND (:customerId IS NULL OR i.customerId = :customerId)
            ORDER BY i.createdAt DESC
            """)
    List<Invoice> search(
            @Param("shopId") Long shopId,
            @Param("status") String status,
            @Param("customerId") Long customerId
    );

    @Query("""
            SELECT i FROM Invoice i
            WHERE i.shopId = :shopId
              AND i.dueDate IS NOT NULL
              AND i.dueDate <= :asOfDate
              AND i.status IN :unpaidStatuses
            ORDER BY i.dueDate ASC
            """)
    List<Invoice> findDueOrOverdue(
            @Param("shopId") Long shopId,
            @Param("asOfDate") LocalDate asOfDate,
            @Param("unpaidStatuses") Collection<String> unpaidStatuses
    );

    @Query("""
            SELECT i FROM Invoice i
            WHERE i.shopId = :shopId
              AND i.createdAt >= :from
              AND i.createdAt <= :to
            """)
    List<Invoice> findByShopIdAndCreatedAtBetween(
            @Param("shopId") Long shopId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to
    );

    List<Invoice> findByShopIdAndStatusIn(Long shopId, Collection<String> statuses);
}
