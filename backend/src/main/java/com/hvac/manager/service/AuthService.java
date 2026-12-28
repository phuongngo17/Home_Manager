package com.hvac.manager.service;

import com.hvac.manager.dto.request.LoginRequest;
import com.hvac.manager.dto.response.LoginResponse;
import com.hvac.manager.dto.response.UserInfoResponse;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.User;
import com.hvac.manager.repository.UserRepository;
import com.hvac.manager.util.JwtUtil;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsernameAndIsActiveTrue(request.username().trim())
                .orElseThrow(() -> new BadCredentialsException("Sai tên đăng nhập hoặc mật khẩu"));

        if (!"OWNER".equals(user.getRole()) || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Sai tên đăng nhập hoặc mật khẩu");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getShopId(), user.getUsername(), user.getRole());
        UserInfoResponse userInfo = toUserInfo(user);
        return new LoginResponse(token, userInfo);
    }

    @Transactional(readOnly = true)
    public UserInfoResponse getCurrentUser(Long userId) {
        User user = userRepository.findByIdAndIsActiveTrue(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản người dùng"));
        return toUserInfo(user);
    }

    private UserInfoResponse toUserInfo(User user) {
        return new UserInfoResponse(
                user.getId(),
                user.getShopId(),
                user.getUsername(),
                user.getFullName(),
                user.getRole()
        );
    }
}
