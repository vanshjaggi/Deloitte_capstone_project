package com.eventzen.backend.config;

import com.eventzen.backend.entity.User;
import com.eventzen.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUserIfMissing("Admin", "User", "admin@eventzen.com", "admin123", "ADMIN");
        seedUserIfMissing("Normal", "User", "user@eventzen.com", "user123", "USER");
    }

    private void seedUserIfMissing(String firstName, String lastName, String email, String rawPassword, String role) {
        if (userRepository.findByEmail(email).isPresent()) {
            return;
        }

        User user = new User();
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRole(role);

        userRepository.save(user);
        log.info("Seeded default {} account: {}", role, email);
    }
}