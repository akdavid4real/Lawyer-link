package com.lawyerlink.email;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final RestClient resendClient = RestClient.builder()
        .baseUrl("https://api.resend.com")
        .build();

    @Value("${app.email.provider:log}")
    private String provider;

    @Value("${app.email.from:Lawyer Link <onboarding@resend.dev>}")
    private String from;

    @Value("${app.email.resend-api-key:}")
    private String resendApiKey;

    public void sendVerificationEmail(String to, String verificationUrl) {
        send(to, "Verify your Lawyer Link email", """
            <p>Welcome to Lawyer Link.</p>
            <p>Please verify your email address to secure your account.</p>
            <p><a href="%s">Verify email address</a></p>
            <p>If you did not create this account, you can ignore this email.</p>
            """.formatted(verificationUrl));
    }

    private void send(String to, String subject, String html) {
        if (!"resend".equalsIgnoreCase(provider)) {
            return;
        }
        if (resendApiKey == null || resendApiKey.isBlank()) {
            throw new IllegalStateException("Resend API key is not configured");
        }
        resendClient.post()
            .uri("/emails")
            .header("Authorization", "Bearer " + resendApiKey)
            .body(Map.of(
                "from", from,
                "to", List.of(to),
                "subject", subject,
                "html", html
            ))
            .retrieve()
            .toBodilessEntity();
    }
}
