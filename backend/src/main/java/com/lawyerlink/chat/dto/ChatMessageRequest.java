package com.lawyerlink.chat.dto;

public record ChatMessageRequest(
    Long appointmentId,
    String body
) {
}
