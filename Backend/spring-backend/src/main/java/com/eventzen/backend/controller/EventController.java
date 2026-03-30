package com.eventzen.backend.controller;

import com.eventzen.backend.dto.request.EventRequest;
import com.eventzen.backend.dto.response.AnalyticsResponse;
import com.eventzen.backend.dto.response.ApiResponse;
import com.eventzen.backend.dto.response.EventResponse;
import com.eventzen.backend.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<EventResponse>>> getAll() {
        return ResponseEntity.ok(new ApiResponse<>(true, "Events fetched successfully", eventService.getAll()));
    }

    @GetMapping("/paginated")
    public ResponseEntity<ApiResponse<Page<EventResponse>>> getAllPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Events fetched successfully", eventService.getAllPaginated(page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<EventResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Event fetched successfully", eventService.getById(id)));
    }

    @PostMapping("/create")
    public ResponseEntity<ApiResponse<EventResponse>> create(@Valid @RequestBody EventRequest request, java.security.Principal principal) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Event created successfully", eventService.create(request, principal.getName())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<EventResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody EventRequest request,
            java.security.Principal principal,
            Authentication authentication) {
        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(a -> "ADMIN".equals(a.getAuthority()));
        return ResponseEntity.ok(new ApiResponse<>(true, "Event updated successfully", eventService.update(id, request, principal.getName(), isAdmin)));
    }

    @GetMapping("/mine")
    public ResponseEntity<ApiResponse<List<EventResponse>>> getMine(java.security.Principal principal) {
        return ResponseEntity.ok(new ApiResponse<>(true, "My events fetched successfully", eventService.getMyEvents(principal.getName())));
    }

    @PatchMapping("/{id}/active")
    public ResponseEntity<ApiResponse<EventResponse>> setActive(
            @PathVariable Long id,
            @RequestParam boolean active,
            java.security.Principal principal,
            Authentication authentication) {
        boolean isAdmin = authentication.getAuthorities().stream().anyMatch(a -> "ADMIN".equals(a.getAuthority()));
        return ResponseEntity.ok(new ApiResponse<>(true, "Event active status updated", eventService.setActive(id, active, principal.getName(), isAdmin)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> delete(@PathVariable Long id) {
        eventService.delete(id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Event deleted successfully", null));
    }

    @PostMapping("/{id}/join")
    public ResponseEntity<ApiResponse<String>> joinEvent(@PathVariable Long id, java.security.Principal principal) {
        // Using email from authenticated principal
        eventService.joinEvent(principal.getName(), id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Joined event successfully", null));
    }

    @PostMapping("/{id}/leave")
    public ResponseEntity<ApiResponse<String>> leaveEvent(@PathVariable Long id, java.security.Principal principal) {
        eventService.leaveEvent(principal.getName(), id);
        return ResponseEntity.ok(new ApiResponse<>(true, "Left event successfully", null));
    }

    @GetMapping("/location/{location}")
    public ResponseEntity<ApiResponse<List<EventResponse>>> getByLocation(@PathVariable String location) {
        return ResponseEntity.ok(new ApiResponse<>(true, "Events fetched successfully", eventService.getEventsByLocation(location)));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse<List<EventResponse>>> getUpcoming() {
        return ResponseEntity.ok(new ApiResponse<>(true, "Upcoming events fetched successfully", eventService.getUpcomingEvents()));
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<AnalyticsResponse>> getAnalytics() {
        return ResponseEntity.ok(new ApiResponse<>(true, "Analytics fetched successfully", eventService.getAnalytics()));
    }
}
