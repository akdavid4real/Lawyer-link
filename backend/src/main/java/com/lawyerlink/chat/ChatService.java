package com.lawyerlink.chat;

import com.lawyerlink.appointment.Appointment;
import com.lawyerlink.appointment.AppointmentRepository;
import com.lawyerlink.appointment.AppointmentStatus;
import com.lawyerlink.chat.dto.ChatMessageRequest;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;

    public List<ChatMessage> messages(Long appointmentId) {
        verifyAccess(appointmentId);
        return chatMessageRepository.findByAppointmentIdOrderBySentAtAsc(appointmentId);
    }

    public ChatMessage save(ChatMessageRequest request) {
        User sender = currentUser();
        Appointment appointment = verifyAccess(request.appointmentId());
        if (appointment.getStatus() == AppointmentStatus.PENDING_PAYMENT) {
            throw new IllegalArgumentException("Chat opens only after payment confirmation");
        }
        ChatMessage message = new ChatMessage();
        message.setAppointment(appointment);
        message.setSender(sender);
        message.setBody(request.body());
        message.setSentAt(LocalDateTime.now());
        return chatMessageRepository.save(message);
    }

    private Appointment verifyAccess(Long appointmentId) {
        User currentUser = currentUser();
        Appointment appointment = appointmentRepository.findById(appointmentId)
            .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        boolean isParticipant = appointment.getClient().getId().equals(currentUser.getId())
            || appointment.getLawyerProfile().getUser().getId().equals(currentUser.getId())
            || currentUser.getRole().name().equals("ADMIN");
        if (!isParticipant) {
            throw new IllegalArgumentException("You do not have access to this appointment chat");
        }
        return appointment;
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
}
