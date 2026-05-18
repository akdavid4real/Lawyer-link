package com.lawyerlink.lawyer.dto;

import com.lawyerlink.common.UserSummary;

import java.util.List;

public record LawyerProfileResponse(
    Long id,
    UserSummary user,
    String bio,
    String city,
    String state,
    Integer yearsOfExperience,
    String languages,
    Double consultationFee,
    String approvalStatus,
    List<SpecialtyResponse> specialties
) {
}
