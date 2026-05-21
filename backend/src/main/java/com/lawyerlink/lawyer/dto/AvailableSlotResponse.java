package com.lawyerlink.lawyer.dto;

public record AvailableSlotResponse(
    String startsAt,
    String endsAt,
    Integer durationMinutes
) {
}
