package com.lawyerlink.payment;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Component
@ConditionalOnProperty(name = "app.payments.mode", havingValue = "paystack")
public class PaystackPaymentProvider implements PaymentProvider {

    private final RestClient restClient = RestClient.builder()
        .baseUrl("https://api.paystack.co")
        .build();

    @Value("${app.paystack.secret-key:}")
    private String secretKey;

    @Value("${app.paystack.callback-url:}")
    private String callbackUrl;

    @Override
    public PaymentInitialization initialize(Payment payment) {
        if (secretKey == null || secretKey.isBlank()) {
            throw new IllegalStateException("Paystack secret key is not configured");
        }
        if (callbackUrl == null || callbackUrl.isBlank()) {
            throw new IllegalStateException("Paystack callback URL is not configured");
        }
        Map<?, ?> response = restClient.post()
            .uri("/transaction/initialize")
            .header("Authorization", "Bearer " + secretKey)
            .body(Map.of(
                "email", payment.getAppointment().getClient().getEmail(),
                "amount", Math.round(payment.getAmount() * 100),
                "reference", payment.getReference(),
                "callback_url", callbackUrl
            ))
            .retrieve()
            .body(Map.class);
        Map<?, ?> data = response == null ? null : (Map<?, ?>) response.get("data");
        if (data == null || data.get("authorization_url") == null) {
            throw new IllegalStateException("Paystack did not return an authorization URL");
        }
        return new PaymentInitialization(
            payment.getReference(),
            "PAYSTACK",
            String.valueOf(data.get("authorization_url")),
            payment.getAmount(),
            true
        );
    }

    @Override
    public boolean verify(String reference) {
        if (secretKey == null || secretKey.isBlank() || reference == null || reference.isBlank()) {
            return false;
        }
        Map<?, ?> response = restClient.get()
            .uri("/transaction/verify/{reference}", reference)
            .header("Authorization", "Bearer " + secretKey)
            .retrieve()
            .body(Map.class);
        Map<?, ?> data = response == null ? null : (Map<?, ?>) response.get("data");
        return data != null && "success".equalsIgnoreCase(String.valueOf(data.get("status")));
    }
}
