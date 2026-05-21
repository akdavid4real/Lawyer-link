package com.lawyerlink.auth.dto;

import com.lawyerlink.user.AccountStatus;
import com.lawyerlink.user.Role;

public record AuthResponse(
    String token,
    Long userId,
    String fullName,
    String email,
    Role role,
    AccountStatus status,
    boolean emailVerified,
    String phone
) {
}
