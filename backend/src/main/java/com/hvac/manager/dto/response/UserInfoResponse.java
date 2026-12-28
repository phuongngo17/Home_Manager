package com.hvac.manager.dto.response;

public record UserInfoResponse(
        Long id,
        Long shopId,
        String username,
        String fullName,
        String role
) {
}
