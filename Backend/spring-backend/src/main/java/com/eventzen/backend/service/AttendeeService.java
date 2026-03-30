package com.eventzen.backend.service;

import com.eventzen.backend.dto.request.AttendeeRequest;
import com.eventzen.backend.dto.response.AttendeeResponse;
import com.eventzen.backend.entity.Attendee;
import com.eventzen.backend.entity.Event;
import com.eventzen.backend.exception.BadRequestException;
import com.eventzen.backend.exception.ResourceNotFoundException;
import com.eventzen.backend.repository.AttendeeRepository;
import com.eventzen.backend.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AttendeeService {

    private final AttendeeRepository attendeeRepository;
    private final EventRepository eventRepository;
    private final com.eventzen.backend.repository.UserRepository userRepository;

    @Value("${email.service.url}")
    private String emailServiceUrl;

    public AttendeeResponse create(AttendeeRequest req) {
        log.info("Registering attendee: {} for event ID: {}", req.getEmail(), req.getEventId());
        Event event = eventRepository.findById(req.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));

        if (event.getCreatedByEmail() != null && event.getCreatedByEmail().equalsIgnoreCase(req.getEmail())) {
            throw new BadRequestException("Event owner cannot attend their own event");
        }

        // Business logic: Check capacity
        if (event.getAttendees() != null && event.getAttendees().size() >= event.getCapacity()) {
            log.warn("Event {} is full (capacity: {}), cannot register attendee: {}", event.getId(), event.getCapacity(), req.getEmail());
            throw new BadRequestException("Event is full");
        }

        // Business logic: Prevent duplicate registration
        if (attendeeRepository.existsByEmailAndEvent(req.getEmail(), event)) {
            log.warn("Duplicate registration attempt for email: {} and event: {}", req.getEmail(), event.getId());
            throw new BadRequestException("Already registered for this event");
        }

        Attendee attendee = new Attendee();
        attendee.setName(req.getName());
        attendee.setEmail(req.getEmail());
        attendee.setEvent(event);

        Attendee saved = attendeeRepository.save(attendee);
        log.info("Attendee registered successfully with ID: {}", saved.getId());

        // Send confirmation email
        sendConfirmationEmail(saved);

        return mapToResponse(saved);
    }

    private void sendConfirmationEmail(Attendee attendee) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = emailServiceUrl + "/api/email/send";

            Map<String, String> body = new HashMap<>();
            body.put("email", attendee.getEmail());
            body.put("subject", "Registration Confirmed: " + attendee.getEvent().getName());
            body.put("message", "Hi " + attendee.getName() + ", your registration for '" + attendee.getEvent().getName() + "' on " + attendee.getEvent().getDate() + " at " + attendee.getEvent().getLocation() + " has been confirmed!");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, String>> requestEntity = new HttpEntity<>(body, headers);
            restTemplate.postForObject(url, requestEntity, String.class);
        } catch (RestClientException e) {
            log.warn("Email service failed for attendee {}: {}", attendee.getId(), e.getMessage());
        }
    }

    public List<AttendeeResponse> getAll() {
        log.info("Fetching all attendees");
        List<AttendeeResponse> attendees = attendeeRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
        log.info("Found {} attendees", attendees.size());
        return attendees;
    }

    public List<AttendeeResponse> getByEmail(String email) {
        log.info("Fetching attendees for email: {}", email);
        List<AttendeeResponse> attendees = attendeeRepository.findByEmail(email)
                .stream()
                .map(this::mapToResponse)
                .toList();
        log.info("Found {} attendees for email {}", attendees.size(), email);
        return attendees;
    }

    public AttendeeResponse joinEvent(String email, String name, Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));

        if (event.getCreatedByEmail() != null && event.getCreatedByEmail().equalsIgnoreCase(email)) {
            throw new BadRequestException("Event owner cannot attend their own event");
        }

        String attendeeName = name;
        if (attendeeName == null || attendeeName.isBlank()) {
            attendeeName = userRepository.findByEmail(email)
                    .map(user -> user.getFirstName() + " " + user.getLastName())
                    .orElse(email);
        }

        AttendeeRequest request = new AttendeeRequest();
        request.setEmail(email);
        request.setName(attendeeName);
        request.setEventId(eventId);
        return create(request);
    }

    public List<AttendeeResponse> getByEventForViewer(Long eventId, String viewerEmail, boolean isAdmin) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));

        boolean isOwner = viewerEmail != null && viewerEmail.equalsIgnoreCase(event.getCreatedByEmail());
        if (!isAdmin && !isOwner) {
            throw new BadRequestException("Only event owner or admin can view attendee list");
        }

        return attendeeRepository.findByEvent(event)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public void leaveEvent(String email, Long eventId) {
        log.info("Removing attendee with email: {} from event ID: {}", email, eventId);
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));

        Attendee attendee = attendeeRepository.findByEmailAndEvent(email, event)
                .orElseThrow(() -> new ResourceNotFoundException("Attendee not found for this event"));

        attendeeRepository.delete(attendee);
        log.info("Attendee removed: {} from event {}", email, eventId);
    }

    public AttendeeResponse getById(Long id) {
        log.info("Fetching attendee with ID: {}", id);
        Attendee attendee = attendeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendee not found with id " + id));
        return mapToResponse(attendee);
    }

    public void delete(Long id) {
        log.info("Deleting attendee with ID: {}", id);
        if (!attendeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Attendee not found with id " + id);
        }
        attendeeRepository.deleteById(id);
        log.info("Attendee deleted with ID: {}", id);
    }

    private AttendeeResponse mapToResponse(Attendee attendee) {
        return new AttendeeResponse(
                attendee.getId(),
                attendee.getName(),
                attendee.getEmail(),
                attendee.getEvent().getId(),
                attendee.getEvent().getName()
        );
    }
}