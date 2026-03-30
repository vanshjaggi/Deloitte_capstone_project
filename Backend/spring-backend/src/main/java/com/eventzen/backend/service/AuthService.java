package com.eventzen.backend.service;

import com.eventzen.backend.dto.request.LoginRequest;
import com.eventzen.backend.dto.request.RegisterRequest;
import com.eventzen.backend.dto.response.AuthResponse;
import com.eventzen.backend.entity.User;
import com.eventzen.backend.exception.BadRequestException;
import com.eventzen.backend.repository.UserRepository;
import com.eventzen.backend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Value("${email.service.url}")
    private String emailServiceUrl;

    public void register(RegisterRequest request) {
        log.info("Registering user with email: {}", request.getEmail());
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            log.warn("Registration failed: Email already exists: {}", request.getEmail());
            throw new BadRequestException("Email already registered");
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");

        userRepository.save(user);
        log.info("User registered successfully: {}", user.getEmail());

        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = emailServiceUrl + "/api/email/send";

            Map<String, String> body = new HashMap<>();
            body.put("email", user.getEmail());
            body.put("subject", "Welcome!");
            body.put("message", "Thanks for registering!");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, String>> requestEntity = new HttpEntity<>(body, headers);
            restTemplate.postForObject(url, requestEntity, String.class);
            log.info("Welcome email sent to: {}", user.getEmail());
        } catch (RestClientException e) {
            log.error("Email service failed for user {}: {}", user.getEmail(), e.getMessage());
        }
    }

    public AuthResponse login(LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("Login failed: User not found: {}", request.getEmail());
                    return new BadRequestException("Invalid credentials");
                });

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            log.warn("Login failed: Invalid password for user: {}", request.getEmail());
            throw new BadRequestException("Invalid credentials");
        }

        String token = jwtUtil.generateToken(user.getEmail());
        log.info("Login successful for user: {}", user.getEmail());
        return new AuthResponse(token);
    }
}
