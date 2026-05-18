package com.lawyerlink.lawyer.dto;

public record AvailabilityResponse(
    Long id,
    String dayOfWeek,
    String startTime,
    String endTime,
    Integer slotDurationMinutes,
    boolean active
) {
}
