package com.lawyerlink.chat;

import com.lawyerlink.appointment.Appointment;
import com.lawyerlink.appointment.AppointmentRepository;
import com.lawyerlink.appointment.AppointmentStatus;
import com.lawyerlink.chat.dto.ChatMessageRequest;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;

    public List<ChatMessage> messages(Long appointmentId, String email) {
        verifyAccess(appointmentId, email);
        return chatMessageRepository.findByAppointmentIdOrderBySentAtAsc(appointmentId);
    }

    public ChatMessage save(ChatMessageRequest request, String email) {
        User sender = currentUser(email);
        Appointment appointment = verifyAccess(request.appointmentId(), email);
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

    private Appointment verifyAccess(Long appointmentId, String email) {
        User currentUser = currentUser(email);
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

    private User currentUser(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
    }
}
