package com.hvac.manager.dto.response;

import com.hvac.manager.model.Customer;

import java.time.LocalDateTime;

public record CustomerResponse(
        Long id,
        Long shopId,
        String name,
        String phone,
        String address,
        String customerType,
        String note,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static CustomerResponse from(Customer c) {
        return new CustomerResponse(
                c.getId(),
                c.getShopId(),
                c.getName(),
                c.getPhone(),
                c.getAddress(),
                c.getCustomerType(),
                c.getNote(),
                c.getCreatedAt(),
                c.getUpdatedAt()
        );
    }
}
