package com.hvac.manager.dto.response;

public record LoginResponse(
        String token,
        UserInfoResponse user
) {
}
