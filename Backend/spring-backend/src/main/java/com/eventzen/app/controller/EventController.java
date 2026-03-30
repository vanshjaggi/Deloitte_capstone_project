package com.eventzen.app.controller;

import com.eventzen.app.entity.Event;
import com.eventzen.app.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventRepository repo;

    @GetMapping
    public List<Event> getAll() {
        return repo.findAll();
    }

    @PostMapping
    public Event create(@RequestBody Event event) {
        return repo.save(event);
    }
}