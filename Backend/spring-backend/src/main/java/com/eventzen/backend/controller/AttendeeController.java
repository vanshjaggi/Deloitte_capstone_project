package com.eventzen.backend.controller;

import com.eventzen.backend.dto.request.AttendeeRequest;
import com.eventzen.backend.dto.response.ApiResponse;
import com.eventzen.backend.dto.response.AttendeeResponse;
import com.eventzen.backend.service.AttendeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendees")
@RequiredArgsConstructor
public class AttendeeController {

    private final AttendeeService attendeeService;

    @PostMapping
    public ResponseEntity<ApiResponse<AttendeeResponse>> create(@Valid @RequestBody AttendeeRequest req) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Attendee registered successfully", attendeeService.create(req)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AttendeeResponse>>> getAll() {
        return ResponseEntity.ok(new ApiResponse<>(true, "Attendees fetched successfully", attendeeService.getAll()));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<List<AttendeeResponse>>> getMyAttendees(java.security.Principal principal) {
        return ResponseEntity.ok(new ApiResponse<>(true, "My attendees fetched successfully", attendeeService.getByEmail(principal.getName())));
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<ApiResponse<List<AttendeeResponse>>> getByEvent(
            @PathVariable Long eventId,
            java.security.Principal principal,
            Authentication authentication) {
        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(a -> "ADMIN".equals(a.getAuthority()));
        return ResponseEntity.ok(new ApiResponse<>(true, "Event attendees fetched successfully",
                attendeeService.getByEventForViewer(eventId, principal.getName(), isAdmin)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AttendeeResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Attendee fetched successfully", attendeeService.getById(id)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(@PathVariable Long id) {
        attendeeService.delete(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Attendee deleted successfully", null));
    }
}