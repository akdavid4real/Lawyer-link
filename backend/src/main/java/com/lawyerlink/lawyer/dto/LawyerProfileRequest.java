package com.lawyerlink.lawyer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.Set;

public record LawyerProfileRequest(
    @NotBlank String bio,
    @NotBlank String city,
    @NotBlank String state,
    @NotNull Integer yearsOfExperience,
    @NotBlank String languages,
    @NotNull Double consultationFee,
    @NotNull Set<Long> specialtyIds
) {
}
