package com.eventzen.backend.repository;

import com.eventzen.backend.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByLocationContainingIgnoreCase(String location);
    List<Event> findByDateGreaterThanEqual(String date);
    List<Event> findByCreatedByEmail(String createdByEmail);
}
