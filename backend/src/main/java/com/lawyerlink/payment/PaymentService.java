package com.lawyerlink.payment;

import com.lawyerlink.appointment.Appointment;
import com.lawyerlink.appointment.AppointmentRepository;
import com.lawyerlink.appointment.AppointmentStatus;
import com.lawyerlink.user.Role;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final AppointmentRepository appointmentRepository;
    private final PaymentProvider paymentProvider;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    @Value("${app.paystack.webhook-secret:}")
    private String paystackWebhookSecret;

    public Map<String, Object> initialize(Long appointmentId) {
        Payment payment = paymentRepository.findByAppointmentId(appointmentId)
            .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        verifyPaymentAccess(payment);
        if (payment.getStatus() == PaymentStatus.PAID) {
            throw new IllegalArgumentException("Payment has already been completed");
        }
        PaymentInitialization initialization = paymentProvider.initialize(payment);
        return Map.of(
            "reference", initialization.reference(),
            "provider", initialization.provider(),
            "authorizationUrl", initialization.authorizationUrl(),
            "amount", initialization.amount(),
            "live", initialization.live()
        );
    }

    public Payment verify(String reference) {
        Payment payment = paymentRepository.findByReference(reference)
            .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        verifyPaymentAccess(payment);
        return verifyPayment(payment);
    }

    public Payment handlePaystackWebhook(String reference) {
        Payment payment = paymentRepository.findByReference(reference)
            .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        return verifyPayment(payment);
    }

    public void verifyWebhookSignature(String rawPayload, String signature) {
        if (paystackWebhookSecret == null || paystackWebhookSecret.isBlank()) {
            throw new IllegalStateException("Paystack webhook secret is not configured");
        }
        if (signature == null || signature.isBlank()) {
            throw new IllegalArgumentException("Paystack webhook signature is required");
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(paystackWebhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            String expected = HexFormat.of().formatHex(mac.doFinal(rawPayload.getBytes(StandardCharsets.UTF_8)));
            if (!MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), signature.getBytes(StandardCharsets.UTF_8))) {
                throw new IllegalArgumentException("Invalid Paystack webhook signature");
            }
        } catch (IllegalArgumentException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to verify Paystack webhook signature", exception);
        }
    }

    public Map<String, Object> parseWebhookPayload(String rawPayload) {
        try {
            return objectMapper.readValue(rawPayload, new TypeReference<>() {});
        } catch (Exception exception) {
            throw new IllegalArgumentException("Invalid Paystack webhook payload");
        }
    }

    private Payment verifyPayment(Payment payment) {
        if (!paymentProvider.verify(payment.getReference())) {
            payment.setStatus(PaymentStatus.FAILED);
            return paymentRepository.save(payment);
        }
        payment.setStatus(PaymentStatus.PAID);
        payment.setVerifiedAt(LocalDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);

        Appointment appointment = payment.getAppointment();
        appointment.setPaymentStatus(PaymentStatus.PAID);
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        appointment.setMeetingLink("Client and lawyer should exchange phone/video details in the chat");
        appointmentRepository.save(appointment);
        return savedPayment;
    }

    private void verifyPaymentAccess(Payment payment) {
        User currentUser = currentUser();
        Appointment appointment = payment.getAppointment();
        boolean canAccess = currentUser.getRole() == Role.ADMIN
            || appointment.getClient().getId().equals(currentUser.getId());
        if (!canAccess) {
            throw new IllegalArgumentException("You do not have access to this payment");
        }
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
}
