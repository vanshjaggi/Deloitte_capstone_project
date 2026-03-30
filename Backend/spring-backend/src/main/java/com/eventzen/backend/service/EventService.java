package com.eventzen.backend.service;

import com.eventzen.backend.dto.request.EventRequest;
import com.eventzen.backend.dto.response.AnalyticsResponse;
import com.eventzen.backend.dto.response.EventResponse;
import com.eventzen.backend.entity.Event;
import com.eventzen.backend.entity.User;
import com.eventzen.backend.exception.BadRequestException;
import com.eventzen.backend.exception.ResourceNotFoundException;
import com.eventzen.backend.repository.EventRepository;
import com.eventzen.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class EventService {

    private static final String DEFAULT_EVENT_IMAGE = "/event_image.svg";
    private static final String DEFAULT_EVENT_DESCRIPTION = "No description provided.";

    private final EventRepository eventRepository;
    private final AttendeeService attendeeService;
    private final UserRepository userRepository;

    @Value("${email.service.url}")
    private String emailServiceUrl;

    public List<EventResponse> getAll() {
        log.info("Fetching all events");
        List<EventResponse> events = eventRepository.findAll()
                .stream()
                .map(this::applyDefaults)
                .map(this::mapToResponse)
                .toList();
        log.info("Found {} events", events.size());
        return events;
    }

    public Page<EventResponse> getAllPaginated(int page, int size) {
        log.info("Fetching events with pagination - page: {}, size: {}", page, size);
        Pageable pageable = PageRequest.of(page, size);
        Page<Event> eventPage = eventRepository.findAll(pageable);
        Page<EventResponse> responsePage = eventPage.map(this::applyDefaults).map(this::mapToResponse);
        log.info("Found {} events on page {} of {}", responsePage.getNumberOfElements(), page, responsePage.getTotalPages());
        return responsePage;
    }

    public EventResponse create(EventRequest request, String creatorEmail) {
        log.info("Creating event: {}", request.getName());
        if (creatorEmail == null || creatorEmail.isBlank()) {
            throw new BadRequestException("Authenticated user is required");
        }

        validateEventDateNotInPast(request.getDate());

        User creator = userRepository.findByEmail(creatorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email " + creatorEmail));

        Event event = mapToEntity(request);
        event.setCreatedByEmail(creator.getEmail());
        event.setActive(true);
        Event saved = eventRepository.save(event);
        log.info("Event created with ID: {}", saved.getId());

        // Send notification email
        sendEventNotification(saved);

        return mapToResponse(saved);
    }

    private void sendEventNotification(Event event) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = emailServiceUrl + "/api/email/send";

            Map<String, String> body = new HashMap<>();
            body.put("email", "admin@eventzen.com"); // Or get from config
            body.put("subject", "New Event Created: " + event.getName());
            body.put("message", "A new event '" + event.getName() + "' has been created for " + event.getDate() + " at " + event.getLocation());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, String>> requestEntity = new HttpEntity<>(body, headers);
            restTemplate.postForObject(url, requestEntity, String.class);
        } catch (RestClientException e) {
            log.warn("Email service failed for event {}: {}", event.getId(), e.getMessage());
        }
    }

    public EventResponse update(Long id, EventRequest request, String userEmail, boolean isAdmin) {
        log.info("Updating event with ID: {}", id);
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + id));

        boolean isOwner = userEmail != null && userEmail.equals(event.getCreatedByEmail());
        if (!isAdmin && !isOwner) {
            throw new BadRequestException("Only the event owner or admin can edit this event");
        }

        validateEventDateNotInPast(request.getDate());

        event.setName(request.getName());
        event.setLocation(request.getLocation());
        event.setDate(request.getDate());
        event.setCapacity(request.getCapacity());
        event.setDescription(request.getDescription());
        event.setImageLink(request.getImageLink());
        Event saved = applyDefaults(eventRepository.save(event));
        log.info("Event updated: {}", saved.getName());
        return mapToResponse(saved);
    }

    public EventResponse getById(Long id) {
        log.info("Fetching event with ID: {}", id);
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + id));
        return mapToResponse(applyDefaults(event));
    }

    public List<EventResponse> getMyEvents(String userEmail) {
        return eventRepository.findByCreatedByEmail(userEmail)
                .stream()
                .map(this::applyDefaults)
                .map(this::mapToResponse)
                .toList();
    }

    public EventResponse setActive(Long id, boolean active, String userEmail, boolean isAdmin) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + id));

        boolean isOwner = userEmail != null && userEmail.equals(event.getCreatedByEmail());
        if (!isAdmin && !isOwner) {
            throw new BadRequestException("Only the event owner or admin can change active status");
        }

        event.setActive(active);
        Event saved = eventRepository.save(event);
        return mapToResponse(applyDefaults(saved));
    }

    public void joinEvent(String userEmail, Long eventId) {
        log.info("User {} joining event {}", userEmail, eventId);
        attendeeService.joinEvent(userEmail, "", eventId);
    }

    public void leaveEvent(String userEmail, Long eventId) {
        log.info("User {} leaving event {}", userEmail, eventId);
        attendeeService.leaveEvent(userEmail, eventId);
    }

    public void delete(Long id) {
        log.info("Deleting event with ID: {}", id);
        if (!eventRepository.existsById(id)) {
            throw new ResourceNotFoundException("Event not found with id " + id);
        }
        eventRepository.deleteById(id);
        log.info("Event deleted with ID: {}", id);
    }

    public List<EventResponse> getEventsByLocation(String location) {
        return eventRepository.findByLocationContainingIgnoreCase(location)
                .stream()
                .map(this::applyDefaults)
                .map(this::mapToResponse)
                .toList();
    }

    public List<EventResponse> getUpcomingEvents() {
        String today = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        return eventRepository.findByDateGreaterThanEqual(today)
                .stream()
                .filter(Event::isActive)
                .map(this::applyDefaults)
                .map(this::mapToResponse)
                .toList();
    }

    public AnalyticsResponse getAnalytics() {
        List<Event> allEvents = eventRepository.findAll();
        String today = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));

        int totalEvents = allEvents.size();
        int upcomingEvents = (int) allEvents.stream()
            .filter(event -> event.isActive() && event.getDate().compareTo(today) >= 0)
                .count();
        int pastEvents = totalEvents - upcomingEvents;

        return new AnalyticsResponse(totalEvents, upcomingEvents, pastEvents);
    }

    private EventResponse mapToResponse(Event event) {
        int attendeeCount = event.getAttendees() == null ? 0 : event.getAttendees().size();
        int safeAttendeeCount = Math.max(attendeeCount, 0);
        return new EventResponse(
                event.getId(),
                event.getName(),
                event.getLocation(),
                event.getDate(),
                event.getCapacity(),
            safeAttendeeCount,
                event.getDescription(),
                event.getImageLink(),
                event.isActive(),
                event.getCreatedByEmail()
        );
    }

    private Event mapToEntity(EventRequest request) {
        Event event = new Event();
        event.setName(request.getName());
        event.setLocation(request.getLocation());
        event.setDate(request.getDate());
        event.setCapacity(request.getCapacity());
        event.setDescription(request.getDescription());
        event.setImageLink(request.getImageLink());
        return applyDefaults(event);
    }

    private Event applyDefaults(Event event) {
        boolean changed = false;

        if (event.getDescription() == null || event.getDescription().isBlank()) {
            event.setDescription(DEFAULT_EVENT_DESCRIPTION);
            changed = true;
        }

        if (event.getImageLink() == null || event.getImageLink().isBlank()) {
            event.setImageLink(DEFAULT_EVENT_IMAGE);
            changed = true;
        }

        if (changed && event.getId() != null) {
            return eventRepository.save(event);
        }

        return event;
    }

    private void validateEventDateNotInPast(String rawDate) {
        if (rawDate == null || rawDate.isBlank()) {
            throw new BadRequestException("Date is required");
        }

        LocalDate parsedDate;
        try {
            String datePart = rawDate.trim();
            if (datePart.length() >= 10) {
                datePart = datePart.substring(0, 10);
            }
            parsedDate = LocalDate.parse(datePart);
        } catch (Exception ex) {
            throw new BadRequestException("Invalid event date format");
        }

        if (parsedDate.isBefore(LocalDate.now())) {
            throw new BadRequestException("Event date cannot be in the past");
        }
    }
}
