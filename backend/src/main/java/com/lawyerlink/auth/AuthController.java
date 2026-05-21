package com.lawyerlink.auth;

import com.lawyerlink.auth.dto.AuthResponse;
import com.lawyerlink.auth.dto.LoginRequest;
import com.lawyerlink.auth.dto.RegisterRequest;
import com.lawyerlink.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public AuthResponse me(@AuthenticationPrincipal User user) {
        return authService.me(user);
    }

    @PostMapping("/resend-verification")
    public void resendVerification(@AuthenticationPrincipal User user) {
        authService.resendVerification(user);
    }

    @PostMapping("/verify-email")
    public AuthResponse verifyEmail(@RequestParam String token) {
        return authService.verifyEmail(token);
    }
}
