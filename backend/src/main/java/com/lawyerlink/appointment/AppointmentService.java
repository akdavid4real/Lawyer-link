package com.lawyerlink.appointment;

import com.lawyerlink.appointment.dto.BookAppointmentRequest;
import com.lawyerlink.lawyer.LawyerProfile;
import com.lawyerlink.lawyer.LawyerProfileRepository;
import com.lawyerlink.lawyer.ProfileApprovalStatus;
import com.lawyerlink.payment.Payment;
import com.lawyerlink.payment.PaymentRepository;
import com.lawyerlink.payment.PaymentStatus;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final LawyerProfileRepository lawyerProfileRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;

    public Appointment book(BookAppointmentRequest request) {
        User client = currentUser();
        LawyerProfile lawyerProfile = lawyerProfileRepository.findById(request.lawyerProfileId())
            .filter(profile -> profile.getApprovalStatus() == ProfileApprovalStatus.APPROVED)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer is not available for booking"));

        LocalDateTime scheduledAt = LocalDateTime.parse(request.scheduledAt());
        if (appointmentRepository.existsByLawyerProfile_IdAndScheduledAt(lawyerProfile.getId(), scheduledAt)) {
            throw new IllegalArgumentException("This slot is already booked");
        }

        Appointment appointment = new Appointment();
        appointment.setClient(client);
        appointment.setLawyerProfile(lawyerProfile);
        appointment.setScheduledAt(scheduledAt);
        appointment.setDurationMinutes(request.durationMinutes());
        appointment.setNotes(request.notes());
        appointment.setStatus(AppointmentStatus.PENDING_PAYMENT);
        appointment.setPaymentStatus(PaymentStatus.PENDING);
        appointment.setMeetingLink("To be shared after payment confirmation");

        Appointment savedAppointment = appointmentRepository.save(appointment);

        Payment payment = new Payment();
        payment.setAppointment(savedAppointment);
        payment.setAmount(lawyerProfile.getConsultationFee());
        payment.setProvider("PAYSTACK");
        payment.setReference("LL-" + UUID.randomUUID());
        payment.setStatus(PaymentStatus.PENDING);
        paymentRepository.save(payment);

        return savedAppointment;
    }

    public List<Appointment> myAppointments() {
        User currentUser = currentUser();
        if (currentUser.getRole().name().equals("LAWYER")) {
            return appointmentRepository.findByLawyerProfile_User_Id(currentUser.getId());
        }
        return appointmentRepository.findByClientId(currentUser.getId());
    }

    public Appointment markCompleted(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
            .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        appointment.setStatus(AppointmentStatus.COMPLETED);
        return appointmentRepository.save(appointment);
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
}
