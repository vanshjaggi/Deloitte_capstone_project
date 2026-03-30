package com.eventzen.backend.service;

import com.eventzen.backend.dto.request.UserRequest;
import com.eventzen.backend.dto.response.UserResponse;
import com.eventzen.backend.entity.User;
import com.eventzen.backend.exception.ResourceNotFoundException;
import com.eventzen.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;

    public List<UserResponse> getAll() {
        log.info("Fetching all users");
        List<UserResponse> users = userRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
        log.info("Found {} users", users.size());
        return users;
    }

    public UserResponse getById(Long id) {
        log.info("Fetching user with ID: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + id));
        return mapToResponse(user);
    }

    public UserResponse getByEmail(String email) {
        log.info("Fetching user with email: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email " + email));
        return mapToResponse(user);
    }

    public UserResponse update(Long id, UserRequest request) {
        log.info("Updating user with ID: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + id));

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setRole(request.getRole() != null ? request.getRole() : user.getRole());

        User saved = userRepository.save(user);
        log.info("User updated: {}", saved.getEmail());
        return mapToResponse(saved);
    }

    public UserResponse updateRole(Long id, String role) {
        log.info("Updating role for user with ID: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + id));

        user.setRole(role);
        User saved = userRepository.save(user);
        log.info("Role updated for user {} -> {}", saved.getEmail(), saved.getRole());
        return mapToResponse(saved);
    }

    public void delete(Long id) {
        log.info("Deleting user with ID: {}", id);
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User not found with id " + id);
        }
        userRepository.deleteById(id);
        log.info("User deleted with ID: {}", id);
    }

    private UserResponse mapToResponse(User user) {
        return new UserResponse(user.getId(), user.getFirstName(), user.getLastName(), user.getEmail(), user.getRole());
    }
}