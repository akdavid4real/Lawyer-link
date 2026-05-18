package com.lawyerlink.payment;

import com.lawyerlink.common.ApiMappers;
import com.lawyerlink.payment.dto.PaymentResponse;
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
}
