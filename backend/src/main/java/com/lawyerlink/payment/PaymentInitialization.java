package com.lawyerlink.payment;

public record PaymentInitialization(
    String reference,
    String provider,
    String authorizationUrl,
    Double amount,
    boolean live
) {
}
