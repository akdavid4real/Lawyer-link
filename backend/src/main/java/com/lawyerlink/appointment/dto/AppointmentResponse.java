package com.lawyerlink.appointment.dto;

import com.lawyerlink.lawyer.dto.LawyerProfileResponse;

public record AppointmentResponse(
    Long id,
    Long clientId,
    LawyerProfileResponse lawyerProfile,
    String scheduledAt,
    Integer durationMinutes,
    String status,
    String paymentStatus,
    String meetingLink,
    String notes
) {
}
