package com.lawyerlink.account;

import com.lawyerlink.account.dto.AccountSettingsRequest;
import com.lawyerlink.account.dto.PasswordChangeRequest;
import com.lawyerlink.auth.dto.AuthResponse;
import com.lawyerlink.security.JwtService;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthResponse updateSettings(User user, AccountSettingsRequest request) {
        userRepository.findByEmail(request.email()).ifPresent(existing -> {
            if (!existing.getId().equals(user.getId())) {
                throw new IllegalArgumentException("Email is already registered");
            }
        });
        boolean emailChanged = !user.getEmail().equalsIgnoreCase(request.email());
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPhone(request.phone());
        if (emailChanged) {
            user.setEmailVerified(false);
        }
        return toResponse(userRepository.save(user));
    }

    public void changePassword(User user, PasswordChangeRequest request) {
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    private AuthResponse toResponse(User user) {
        String token = jwtService.generateToken(user, Map.of(
            "role", user.getRole().name(),
            "status", user.getStatus().name(),
            "userId", user.getId()
        ));
        return new AuthResponse(
            token,
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole(),
            user.getStatus(),
            user.isEmailVerified(),
            user.getPhone()
        );
    }
}
