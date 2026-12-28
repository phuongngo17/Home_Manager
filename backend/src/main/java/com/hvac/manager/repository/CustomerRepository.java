package com.hvac.manager.repository;

import com.hvac.manager.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    List<Customer> findByShopIdOrderByCreatedAtDesc(Long shopId);
    Optional<Customer> findByIdAndShopId(Long id, Long shopId);
    Optional<Customer> findByShopIdAndPhone(Long shopId, String phone);
    boolean existsByShopIdAndPhone(Long shopId, String phone);
    boolean existsByShopIdAndPhoneAndIdNot(Long shopId, String phone, Long id);

    @Query("""
            SELECT c FROM Customer c
            WHERE c.shopId = :shopId
              AND (:type IS NULL OR c.customerType = :type)
              AND (:keyword IS NULL
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(c.phone) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(c.address, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY c.createdAt DESC
            """)
    List<Customer> search(
            @Param("shopId") Long shopId,
            @Param("keyword") String keyword,
            @Param("type") String type
    );
}
