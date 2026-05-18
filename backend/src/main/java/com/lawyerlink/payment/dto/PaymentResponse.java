package com.lawyerlink.payment.dto;

public record PaymentResponse(
    Long id,
    Long appointmentId,
    Double amount,
    String provider,
    String reference,
    String status,
    String verifiedAt
) {
}
