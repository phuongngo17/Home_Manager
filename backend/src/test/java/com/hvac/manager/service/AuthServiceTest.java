package com.hvac.manager.service;

import com.hvac.manager.dto.request.LoginRequest;
import com.hvac.manager.dto.response.LoginResponse;
import com.hvac.manager.dto.response.UserInfoResponse;
import com.hvac.manager.model.User;
import com.hvac.manager.repository.UserRepository;
import com.hvac.manager.util.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    private PasswordEncoder passwordEncoder;
    private JwtUtil jwtUtil;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        jwtUtil = new JwtUtil("test-secret-key-with-at-least-32-bytes-length-123456", 60_000L);
        authService = new AuthService(userRepository, passwordEncoder, jwtUtil);
    }

    @Test
    void login_validOwnerCredentials_returnsTokenAndUserInfo() {
        String rawPassword = "SampleDevPassword123!";
        User owner = User.builder()
                .id(1L)
                .shopId(1L)
                .username("owner")
                .passwordHash(passwordEncoder.encode(rawPassword))
                .fullName("Chủ tiệm Điện lạnh Gia đình")
                .role("OWNER")
                .isActive(true)
                .build();

        when(userRepository.findByUsernameAndIsActiveTrue("owner")).thenReturn(Optional.of(owner));

        LoginResponse response = authService.login(new LoginRequest("owner", rawPassword));

        assertThat(response.token()).isNotBlank();
        assertThat(jwtUtil.isTokenValid(response.token())).isTrue();
        assertThat(response.user().id()).isEqualTo(1L);
        assertThat(response.user().shopId()).isEqualTo(1L);
        assertThat(response.user().username()).isEqualTo("owner");
        assertThat(response.user().role()).isEqualTo("OWNER");
    }

    @Test
    void login_wrongPassword_throwsBadCredentialsException() {
        User owner = User.builder()
                .id(1L)
                .shopId(1L)
                .username("owner")
                .passwordHash(passwordEncoder.encode("CorrectPassword"))
                .fullName("Chủ tiệm")
                .role("OWNER")
                .isActive(true)
                .build();

        when(userRepository.findByUsernameAndIsActiveTrue("owner")).thenReturn(Optional.of(owner));

        assertThatThrownBy(() -> authService.login(new LoginRequest("owner", "WrongPassword")))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void getCurrentUser_activeOwner_returnsUserInfo() {
        User owner = User.builder()
                .id(1L)
                .shopId(1L)
                .username("owner")
                .fullName("Chủ tiệm")
                .role("OWNER")
                .isActive(true)
                .build();

        when(userRepository.findByIdAndIsActiveTrue(1L)).thenReturn(Optional.of(owner));

        UserInfoResponse info = authService.getCurrentUser(1L);

        assertThat(info.id()).isEqualTo(1L);
        assertThat(info.shopId()).isEqualTo(1L);
        assertThat(info.username()).isEqualTo("owner");
        assertThat(info.role()).isEqualTo("OWNER");
    }
}
