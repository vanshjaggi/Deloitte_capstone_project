package com.eventzen.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AttendeeResponse {
    private Long id;
    private String name;
    private String email;
    private Long eventId;
    private String eventName;
}