package com.lawyerlink.account.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record AccountSettingsRequest(
    @NotBlank String fullName,
    @Email @NotBlank String email,
    String phone
) {
}
