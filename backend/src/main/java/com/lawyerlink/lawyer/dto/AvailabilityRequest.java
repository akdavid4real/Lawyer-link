package com.lawyerlink.lawyer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AvailabilityRequest(
    @NotBlank String dayOfWeek,
    @NotBlank String startTime,
    @NotBlank String endTime,
    @NotNull Integer slotDurationMinutes
) {
}
