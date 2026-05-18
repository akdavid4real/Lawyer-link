package com.lawyerlink.chat.dto;

import com.lawyerlink.common.UserSummary;

public record ChatMessageResponse(
    Long id,
    Long appointmentId,
    UserSummary sender,
    String body,
    String sentAt
) {
}
