package com.lawyerlink.auth;

import com.lawyerlink.auth.dto.AuthResponse;
import com.lawyerlink.auth.dto.LoginRequest;
import com.lawyerlink.auth.dto.RegisterRequest;
import com.lawyerlink.lawyer.LawyerProfile;
import com.lawyerlink.lawyer.LawyerProfileRepository;
import com.lawyerlink.lawyer.ProfileApprovalStatus;
import com.lawyerlink.email.EmailService;
import com.lawyerlink.security.JwtService;
import com.lawyerlink.user.AccountStatus;
import com.lawyerlink.user.Role;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final LawyerProfileRepository lawyerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final EmailService emailService;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public AuthResponse register(RegisterRequest request) {
        userRepository.findByEmail(request.email()).ifPresent(existing -> {
            throw new IllegalArgumentException("Email is already registered");
        });

        User user = new User();
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setStatus(AccountStatus.ACTIVE);
        user.setEmailVerified(false);
        User savedUser = userRepository.save(user);

        if (savedUser.getRole() == Role.LAWYER) {
            LawyerProfile profile = new LawyerProfile();
            profile.setUser(savedUser);
            profile.setApprovalStatus(ProfileApprovalStatus.PENDING);
            profile.setCity("");
            profile.setState("");
            profile.setBio("");
            profile.setConsultationFee(0.0);
            lawyerProfileRepository.save(profile);
        }

        sendVerificationEmail(savedUser);
        return toResponse(savedUser);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );
        User user = userRepository.findByEmail(request.email())
            .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
        return toResponse(user);
    }

    public AuthResponse me(User user) {
        return toResponse(user);
    }

    public void resendVerification(User user) {
        if (user.isEmailVerified()) {
            throw new IllegalArgumentException("Email is already verified");
        }
        sendVerificationEmail(user);
    }

    public AuthResponse verifyEmail(String token) {
        EmailVerificationToken verificationToken = emailVerificationTokenRepository.findByToken(token)
            .orElseThrow(() -> new IllegalArgumentException("Verification token is invalid"));
        if (verificationToken.getUsedAt() != null) {
            throw new IllegalArgumentException("Verification token has already been used");
        }
        if (verificationToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Verification token has expired");
        }
        User user = verificationToken.getUser();
        user.setEmailVerified(true);
        verificationToken.setUsedAt(LocalDateTime.now());
        emailVerificationTokenRepository.save(verificationToken);
        userRepository.save(user);
        return toResponse(user);
    }

    private void sendVerificationEmail(User user) {
        EmailVerificationToken verificationToken = new EmailVerificationToken();
        verificationToken.setUser(user);
        verificationToken.setToken(UUID.randomUUID().toString());
        verificationToken.setExpiresAt(LocalDateTime.now().plusHours(24));
        EmailVerificationToken savedToken = emailVerificationTokenRepository.save(verificationToken);
        emailService.sendVerificationEmail(
            user.getEmail(),
            frontendUrl + "/verify-email?token=" + savedToken.getToken()
        );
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
