package com.hvac.manager.repository;

import com.hvac.manager.model.StaticErrorCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StaticErrorCodeRepository extends JpaRepository<StaticErrorCode, Long> {
    List<StaticErrorCode> findByBrandIgnoreCaseOrderByCodeAsc(String brand);
    Optional<StaticErrorCode> findByBrandIgnoreCaseAndCodeIgnoreCase(String brand, String code);

    @Query("""
            SELECT e FROM StaticErrorCode e
            WHERE (:brand IS NULL OR LOWER(e.brand) = LOWER(:brand))
              AND (:keyword IS NULL
                   OR LOWER(e.code) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(e.symptom) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(e.cause, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(e.checkGuide, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY e.brand ASC, e.code ASC
            """)
    List<StaticErrorCode> search(
            @Param("brand") String brand,
            @Param("keyword") String keyword
    );
}
