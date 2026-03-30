package com.eventzen.backend.service;

import com.eventzen.backend.dto.request.LoginRequest;
import com.eventzen.backend.dto.request.RegisterRequest;
import com.eventzen.backend.dto.response.AuthResponse;
import com.eventzen.backend.entity.User;
import com.eventzen.backend.exception.BadRequestException;
import com.eventzen.backend.repository.UserRepository;
import com.eventzen.backend.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.MockedConstruction;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mockConstruction;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    private AuthService authService;

    @BeforeEach
    @SuppressWarnings("unused")
    void setUp() {
        authService = new AuthService(userRepository, passwordEncoder, jwtUtil);
        ReflectionTestUtils.setField(authService, "emailServiceUrl", "http://node-backend:5000");
    }

    @Test
    void registerNewUser_savesUser() {
        RegisterRequest request = new RegisterRequest();
        request.setFirstName("Normal");
        request.setLastName("User");
        request.setEmail("user@example.com");
        request.setPassword("password123");

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("password123")).thenReturn("encoded-password");

        try (@SuppressWarnings("unused") MockedConstruction<RestTemplate> ignored = mockConstruction(
                RestTemplate.class,
                (mock, context) -> when(mock.postForObject(
                        eq("http://node-backend:5000/api/email/send"),
                        any(HttpEntity.class),
                        eq(String.class)
                )).thenReturn("ok")
        )) {
            authService.register(request);
        }

        verify(userRepository).save(any(User.class));
    }

    @Test
    void registerDuplicateEmail_throwsBadRequest() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("existing@example.com");

        when(userRepository.findByEmail("existing@example.com")).thenReturn(Optional.of(new User()));

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.register(request));
        assertEquals("Email already registered", ex.getMessage());
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void loginValidUser_returnsToken() {
        LoginRequest request = new LoginRequest();
        request.setEmail("admin@example.com");
        request.setPassword("secret");

        User user = new User();
        user.setEmail("admin@example.com");
        user.setPassword("encoded-secret");

        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("secret", "encoded-secret")).thenReturn(true);
        when(jwtUtil.generateToken("admin@example.com")).thenReturn("jwt-token");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("jwt-token", response.getToken());
    }

    @Test
    void loginUnknownEmail_throwsBadRequest() {
        LoginRequest request = new LoginRequest();
        request.setEmail("missing@example.com");
        request.setPassword("secret");

        when(userRepository.findByEmail("missing@example.com")).thenReturn(Optional.empty());

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.login(request));
        assertEquals("Invalid credentials", ex.getMessage());
    }

    @Test
    void loginWrongPassword_throwsBadRequest() {
        LoginRequest request = new LoginRequest();
        request.setEmail("user@example.com");
        request.setPassword("wrong-password");

        User user = new User();
        user.setEmail("user@example.com");
        user.setPassword("encoded-password");

        when(userRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "encoded-password")).thenReturn(false);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.login(request));
        assertEquals("Invalid credentials", ex.getMessage());
    }
}
