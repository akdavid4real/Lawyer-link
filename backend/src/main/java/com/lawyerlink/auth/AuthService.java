package com.lawyerlink.auth;

import com.lawyerlink.auth.dto.AuthResponse;
import com.lawyerlink.auth.dto.LoginRequest;
import com.lawyerlink.auth.dto.RegisterRequest;
import com.lawyerlink.lawyer.LawyerProfile;
import com.lawyerlink.lawyer.LawyerProfileRepository;
import com.lawyerlink.lawyer.ProfileApprovalStatus;
import com.lawyerlink.security.JwtService;
import com.lawyerlink.user.AccountStatus;
import com.lawyerlink.user.Role;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final LawyerProfileRepository lawyerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest request) {
        userRepository.findByEmail(request.email()).ifPresent(existing -> {
            throw new IllegalArgumentException("Email is already registered");
        });

        User user = new User();
        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setStatus(request.role() == Role.LAWYER ? AccountStatus.PENDING_APPROVAL : AccountStatus.ACTIVE);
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

    private AuthResponse toResponse(User user) {
        String token = jwtService.generateToken(user, Map.of(
            "role", user.getRole().name(),
            "status", user.getStatus().name(),
            "userId", user.getId()
        ));
        return new AuthResponse(token, user.getId(), user.getFullName(), user.getEmail(), user.getRole(), user.getStatus());
    }
}
