package com.hvac.manager.config;

public record AuthenticatedUser(
        Long id,
        Long shopId,
        String username,
        String fullName,
        String role
) {
}
