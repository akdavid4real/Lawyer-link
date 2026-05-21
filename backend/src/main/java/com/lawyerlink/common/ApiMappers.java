package com.lawyerlink.common;

import com.lawyerlink.admin.dto.AdminDashboardResponse;
import com.lawyerlink.appointment.Appointment;
import com.lawyerlink.appointment.dto.AppointmentResponse;
import com.lawyerlink.chat.ChatMessage;
import com.lawyerlink.chat.dto.ChatMessageResponse;
import com.lawyerlink.lawyer.AvailabilityRule;
import com.lawyerlink.lawyer.LawyerProfile;
import com.lawyerlink.lawyer.Specialty;
import com.lawyerlink.lawyer.dto.AvailabilityResponse;
import com.lawyerlink.lawyer.dto.LawyerProfileResponse;
import com.lawyerlink.lawyer.dto.SpecialtyResponse;
import com.lawyerlink.payment.Payment;
import com.lawyerlink.payment.dto.PaymentResponse;
import com.lawyerlink.user.User;

import java.util.Map;

public final class ApiMappers {

    private ApiMappers() {
    }

    public static UserSummary toUserSummary(User user) {
        return new UserSummary(user.getId(), user.getFullName(), user.getEmail());
    }

    public static SpecialtyResponse toSpecialtyResponse(Specialty specialty) {
        return new SpecialtyResponse(specialty.getId(), specialty.getName());
    }

    public static LawyerProfileResponse toLawyerProfileResponse(LawyerProfile profile) {
        return new LawyerProfileResponse(
            profile.getId(),
            toUserSummary(profile.getUser()),
            profile.getBio(),
            profile.getCity(),
            profile.getState(),
            profile.getYearsOfExperience(),
            profile.getLanguages(),
            profile.getConsultationFee(),
            profile.getApprovalStatus().name(),
            profile.getSpecialties().stream().map(ApiMappers::toSpecialtyResponse).toList()
        );
    }

    public static AvailabilityResponse toAvailabilityResponse(AvailabilityRule rule) {
        return new AvailabilityResponse(
            rule.getId(),
            rule.getDayOfWeek().name(),
            rule.getStartTime().toString(),
            rule.getEndTime().toString(),
            rule.getSlotDurationMinutes(),
            rule.isActive()
        );
    }

    public static AppointmentResponse toAppointmentResponse(Appointment appointment) {
        return new AppointmentResponse(
            appointment.getId(),
            appointment.getClient().getId(),
            toLawyerProfileResponse(appointment.getLawyerProfile()),
            appointment.getScheduledAt().toString(),
            appointment.getDurationMinutes(),
            appointment.getStatus().name(),
            appointment.getPaymentStatus().name(),
            appointment.getMeetingLink(),
            appointment.getNotes()
        );
    }

    public static PaymentResponse toPaymentResponse(Payment payment) {
        return new PaymentResponse(
            payment.getId(),
            payment.getAppointment().getId(),
            payment.getAmount(),
            payment.getProvider(),
            payment.getReference(),
            payment.getStatus().name(),
            payment.getVerifiedAt() == null ? null : payment.getVerifiedAt().toString()
        );
    }

    public static ChatMessageResponse toChatMessageResponse(ChatMessage message) {
        return new ChatMessageResponse(
            message.getId(),
            message.getAppointment().getId(),
            toUserSummary(message.getSender()),
            message.getBody(),
            message.getSentAt().toString()
        );
    }

    public static AdminDashboardResponse toAdminDashboardResponse(Map<String, Long> dashboard) {
        return new AdminDashboardResponse(
            dashboard.getOrDefault("pendingLawyers", 0L),
            dashboard.getOrDefault("approvedLawyers", 0L),
            dashboard.getOrDefault("totalClients", 0L),
            dashboard.getOrDefault("totalAppointments", 0L),
            dashboard.getOrDefault("confirmedAppointments", 0L),
            dashboard.getOrDefault("completedAppointments", 0L),
            dashboard.getOrDefault("totalPayments", 0L),
            dashboard.getOrDefault("paidPayments", 0L),
            dashboard.getOrDefault("openInquiries", 0L)
        );
    }
}
