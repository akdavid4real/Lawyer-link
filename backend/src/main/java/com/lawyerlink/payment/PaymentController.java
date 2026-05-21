package com.lawyerlink.payment;

import com.lawyerlink.common.ApiMappers;
import com.lawyerlink.payment.dto.PaymentResponse;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/initialize/{appointmentId}")
    @PreAuthorize("hasRole('CLIENT')")
    public Map<String, Object> initialize(@PathVariable Long appointmentId) {
        return paymentService.initialize(appointmentId);
    }

    @PostMapping("/verify/{reference}")
    public PaymentResponse verify(@PathVariable String reference) {
        return ApiMappers.toPaymentResponse(paymentService.verify(reference));
    }

    @GetMapping("/callback")
    public PaymentResponse callback(@RequestParam String reference) {
        return ApiMappers.toPaymentResponse(paymentService.verify(reference));
    }

    @PostMapping("/paystack/webhook")
    public PaymentResponse paystackWebhook(@RequestBody String rawPayload, HttpServletRequest request) {
        paymentService.verifyWebhookSignature(rawPayload, request.getHeader("x-paystack-signature"));
        Map<String, Object> payload = paymentService.parseWebhookPayload(rawPayload);
        Object data = payload.get("data");
        if (!(data instanceof Map<?, ?> dataMap)) {
            throw new IllegalArgumentException("Invalid Paystack webhook payload");
        }
        Object reference = dataMap.get("reference");
        if (reference == null) {
            throw new IllegalArgumentException("Payment reference is required");
        }
        return ApiMappers.toPaymentResponse(paymentService.handlePaystackWebhook(String.valueOf(reference)));
    }
}
