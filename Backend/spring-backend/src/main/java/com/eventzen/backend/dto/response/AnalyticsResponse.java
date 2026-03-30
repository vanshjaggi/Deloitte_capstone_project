package com.eventzen.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AnalyticsResponse {
    private int totalEvents;
    private int upcomingEvents;
    private int pastEvents;
}