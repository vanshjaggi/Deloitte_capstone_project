package com.eventzen.backend.service;

import com.eventzen.backend.dto.request.EventRequest;
import com.eventzen.backend.dto.response.EventResponse;
import com.eventzen.backend.entity.Event;
import com.eventzen.backend.exception.ResourceNotFoundException;
import com.eventzen.backend.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;

    public List<EventResponse> getAll() {
        return eventRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public EventResponse create(EventRequest request) {
        Event event = mapToEntity(request);
        Event saved = eventRepository.save(event);
        return mapToResponse(saved);
    }

    public EventResponse getById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + id));
        return mapToResponse(event);
    }

    public void delete(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new ResourceNotFoundException("Event not found with id " + id);
        }
        eventRepository.deleteById(id);
    }

    private EventResponse mapToResponse(Event event) {
        return new EventResponse(event.getId(), event.getName(), event.getLocation(), event.getDate());
    }

    private Event mapToEntity(EventRequest request) {
        Event event = new Event();
        event.setName(request.getName());
        event.setLocation(request.getLocation());
        event.setDate(request.getDate());
        return event;
    }
}
