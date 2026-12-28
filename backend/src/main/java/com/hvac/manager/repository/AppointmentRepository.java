package com.hvac.manager.repository;

import com.hvac.manager.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByShopIdOrderByScheduledAtAsc(Long shopId);
    List<Appointment> findByShopIdAndStatusOrderByScheduledAtAsc(Long shopId, String status);
    Optional<Appointment> findByIdAndShopId(Long id, Long shopId);

    @Query("""
            SELECT a FROM Appointment a
            WHERE a.shopId = :shopId
              AND a.scheduledAt >= :from
              AND a.scheduledAt <= :to
              AND a.status NOT IN :excludedStatuses
            ORDER BY a.scheduledAt ASC
            """)
    List<Appointment> findUpcomingInWindow(
            @Param("shopId") Long shopId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to,
            @Param("excludedStatuses") Collection<String> excludedStatuses
    );

    @Query("""
            SELECT a FROM Appointment a
            WHERE a.shopId = :shopId
              AND (:from IS NULL OR a.scheduledAt >= :from)
              AND (:to IS NULL OR a.scheduledAt < :to)
              AND (:status IS NULL OR a.status = :status)
              AND (:handledBy IS NULL OR a.handledBy = :handledBy)
            ORDER BY a.scheduledAt ASC
            """)
    List<Appointment> search(
            @Param("shopId") Long shopId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to,
            @Param("status") String status,
            @Param("handledBy") Long handledBy
    );

    @Query("""
            SELECT COUNT(a) > 0 FROM Appointment a
            WHERE a.shopId = :shopId
              AND a.handledBy = :handledBy
              AND a.status NOT IN :closedStatuses
              AND a.scheduledAt >= :windowStart
              AND a.scheduledAt <= :windowEnd
            """)
    boolean existsConflictInWindow(
            @Param("shopId") Long shopId,
            @Param("handledBy") Long handledBy,
            @Param("windowStart") LocalDateTime windowStart,
            @Param("windowEnd") LocalDateTime windowEnd,
            @Param("closedStatuses") Collection<String> closedStatuses
    );
}
