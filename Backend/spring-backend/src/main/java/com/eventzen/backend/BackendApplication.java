package com.eventzen.backend;

import com.eventzen.backend.entity.User;
import com.eventzen.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class BackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(BackendApplication.class, args);
	}

	@Bean
	public CommandLineRunner dataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			if (userRepository.findByEmail("admin@eventzen.com").isEmpty()) {
				User admin = new User();
				admin.setFirstName("Admin");
				admin.setLastName("Eventzen");
				admin.setEmail("admin@eventzen.com");
				admin.setPassword(passwordEncoder.encode("admin123"));
				admin.setRole("ADMIN");
				userRepository.save(admin);
			}

			if (userRepository.findByEmail("user@eventzen.com").isEmpty()) {
				User user = new User();
				user.setFirstName("Sample");
				user.setLastName("User");
				user.setEmail("user@eventzen.com");
				user.setPassword(passwordEncoder.encode("user123"));
				user.setRole("USER");
				userRepository.save(user);
			}
		};
	}
}

