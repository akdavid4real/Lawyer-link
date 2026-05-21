package com.lawyerlink.contact.dto;

public record ContactInquiryResponse(
    Long id,
    String fullName,
    String email,
    String phone,
    String legalArea,
    String subject,
    String message,
    String createdAt,
    boolean resolved
) {
}
