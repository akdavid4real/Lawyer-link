package com.lawyerlink.appointment;

import com.lawyerlink.appointment.dto.BookAppointmentRequest;
import com.lawyerlink.lawyer.LawyerProfile;
import com.lawyerlink.lawyer.LawyerProfileRepository;
import com.lawyerlink.lawyer.ProfileApprovalStatus;
import com.lawyerlink.lawyer.AvailabilityRule;
import com.lawyerlink.lawyer.AvailabilityRuleRepository;
import com.lawyerlink.payment.Payment;
import com.lawyerlink.payment.PaymentRepository;
import com.lawyerlink.payment.PaymentStatus;
import com.lawyerlink.user.Role;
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
    private final AvailabilityRuleRepository availabilityRuleRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;

    public Appointment book(BookAppointmentRequest request) {
        User client = currentUser();
        LawyerProfile lawyerProfile = lawyerProfileRepository.findById(request.lawyerProfileId())
            .filter(profile -> profile.getApprovalStatus() == ProfileApprovalStatus.APPROVED)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer is not available for booking"));

        LocalDateTime scheduledAt = LocalDateTime.parse(request.scheduledAt());
        if (!scheduledAt.isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException("Appointment time must be in the future");
        }
        if (request.durationMinutes() < 15) {
            throw new IllegalArgumentException("Appointment duration must be at least 15 minutes");
        }
        LocalDateTime endsAt = scheduledAt.plusMinutes(request.durationMinutes());
        boolean available = availabilityRuleRepository.findByLawyerProfileId(lawyerProfile.getId()).stream()
            .filter(AvailabilityRule::isActive)
            .anyMatch(rule -> rule.getDayOfWeek() == scheduledAt.getDayOfWeek()
                && !scheduledAt.toLocalTime().isBefore(rule.getStartTime())
                && !endsAt.toLocalTime().isAfter(rule.getEndTime())
                && request.durationMinutes() <= rule.getSlotDurationMinutes());
        if (!available) {
            throw new IllegalArgumentException("Requested time is outside the lawyer's availability");
        }
        boolean overlapsExistingBooking = appointmentRepository.findByLawyerProfile_Id(lawyerProfile.getId()).stream()
            .filter(appointment -> appointment.getStatus() != AppointmentStatus.CANCELLED)
            .anyMatch(appointment -> {
                LocalDateTime existingStart = appointment.getScheduledAt();
                LocalDateTime existingEnd = existingStart.plusMinutes(appointment.getDurationMinutes());
                return scheduledAt.isBefore(existingEnd) && endsAt.isAfter(existingStart);
            });
        if (overlapsExistingBooking) {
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
        if (currentUser.getRole().name().equals("ADMIN")) {
            return appointmentRepository.findAll();
        }
        return appointmentRepository.findByClientId(currentUser.getId());
    }

    public Appointment markCompleted(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
            .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        User currentUser = currentUser();
        boolean canComplete = currentUser.getRole() == Role.ADMIN
            || appointment.getLawyerProfile().getUser().getId().equals(currentUser.getId());
        if (!canComplete) {
            throw new IllegalArgumentException("Only the assigned lawyer or an admin can complete this appointment");
        }
        if (appointment.getStatus() != AppointmentStatus.CONFIRMED) {
            throw new IllegalArgumentException("Only confirmed appointments can be completed");
        }
        appointment.setStatus(AppointmentStatus.COMPLETED);
        return appointmentRepository.save(appointment);
    }

    public Appointment cancel(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
            .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        User currentUser = currentUser();
        boolean canCancel = currentUser.getRole() == Role.ADMIN
            || appointment.getClient().getId().equals(currentUser.getId())
            || appointment.getLawyerProfile().getUser().getId().equals(currentUser.getId());
        if (!canCancel) {
            throw new IllegalArgumentException("You do not have access to this appointment");
        }
        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new IllegalArgumentException("Completed appointments cannot be cancelled");
        }
        appointment.setStatus(AppointmentStatus.CANCELLED);
        return appointmentRepository.save(appointment);
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
}
