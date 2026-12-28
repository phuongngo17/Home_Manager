package com.hvac.manager.service;

import com.hvac.manager.util.JwtUtil;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtUtilTest {

    private static final String TEST_SECRET = "test-secret-key-with-at-least-32-bytes-length-123456";

    @Test
    void generateAndValidateToken_extractsClaimsCorrectly() {
        JwtUtil jwtUtil = new JwtUtil(TEST_SECRET, 60_000L);

        String token = jwtUtil.generateToken(1L, 1L, "owner", "OWNER");

        assertThat(jwtUtil.isTokenValid(token)).isTrue();
        assertThat(jwtUtil.extractUsername(token)).isEqualTo("owner");
        assertThat(jwtUtil.extractUserId(token)).isEqualTo(1L);
        assertThat(jwtUtil.extractShopId(token)).isEqualTo(1L);
        assertThat(jwtUtil.extractRole(token)).isEqualTo("OWNER");
    }

    @Test
    void isTokenValid_invalidToken_returnsFalse() {
        JwtUtil jwtUtil = new JwtUtil(TEST_SECRET, 60_000L);

        assertThat(jwtUtil.isTokenValid("invalid.jwt.token")).isFalse();
    }

    @Test
    void constructor_shortSecret_throwsIllegalStateException() {
        assertThatThrownBy(() -> new JwtUtil("short-secret", 60_000L))
                .isInstanceOf(IllegalStateException.class);
    }
}
