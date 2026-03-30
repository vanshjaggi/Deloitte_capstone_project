package com.eventzen.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class EventResponse {
    private Long id;
    private String name;
    private String location;
    private String date;
}
