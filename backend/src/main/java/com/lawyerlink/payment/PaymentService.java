package com.lawyerlink.payment;

import com.lawyerlink.appointment.Appointment;
import com.lawyerlink.appointment.AppointmentRepository;
import com.lawyerlink.appointment.AppointmentStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final AppointmentRepository appointmentRepository;

    public Map<String, Object> initialize(Long appointmentId) {
        Payment payment = paymentRepository.findByAppointmentId(appointmentId)
            .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        return Map.of(
            "reference", payment.getReference(),
            "provider", payment.getProvider(),
            "authorizationUrl", "https://checkout.paystack.com/" + payment.getReference(),
            "amount", payment.getAmount()
        );
    }

    public Payment verify(String reference) {
        Payment payment = paymentRepository.findByReference(reference)
            .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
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
}
