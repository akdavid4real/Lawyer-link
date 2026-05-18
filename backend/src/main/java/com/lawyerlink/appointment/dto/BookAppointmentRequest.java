package com.lawyerlink.appointment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record BookAppointmentRequest(
    @NotNull Long lawyerProfileId,
    @NotBlank String scheduledAt,
    @NotNull Integer durationMinutes,
    String notes
) {
}
