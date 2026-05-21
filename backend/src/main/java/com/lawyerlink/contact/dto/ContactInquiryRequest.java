package com.lawyerlink.contact.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactInquiryRequest(
    @NotBlank String fullName,
    @NotBlank @Email String email,
    String phone,
    String legalArea,
    @NotBlank String subject,
    @NotBlank @Size(max = 2500) String message
) {
}
