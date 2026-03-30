package com.eventzen.backend.repository;

import com.eventzen.backend.entity.Attendee;
import com.eventzen.backend.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttendeeRepository extends JpaRepository<Attendee, Long> {
    boolean existsByEmailAndEvent(String email, Event event);
    List<Attendee> findByEvent(Event event);
    List<Attendee> findByEmail(String email);
    java.util.Optional<Attendee> findByEmailAndEvent(String email, Event event);
}