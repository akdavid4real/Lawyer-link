package com.lawyerlink.chat;

import com.lawyerlink.chat.dto.ChatMessageRequest;
import com.lawyerlink.chat.dto.ChatMessageResponse;
import com.lawyerlink.common.ApiMappers;
import com.lawyerlink.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    @GetMapping("/{appointmentId}")
    public List<ChatMessageResponse> messages(@PathVariable Long appointmentId, @AuthenticationPrincipal User user) {
        return chatService.messages(appointmentId, user.getEmail()).stream()
            .map(ApiMappers::toChatMessageResponse)
            .toList();
    }

    @PostMapping
    public ChatMessageResponse send(@RequestBody ChatMessageRequest request, @AuthenticationPrincipal User user) {
        ChatMessage saved = chatService.save(request, user.getEmail());
        ChatMessageResponse response = ApiMappers.toChatMessageResponse(saved);
        sendToParticipants(saved, response);
        return response;
    }

    @MessageMapping("/chat.send")
    public void sendRealtime(ChatMessageRequest request, Principal principal) {
        ChatMessage saved = chatService.save(request, principal.getName());
        sendToParticipants(saved, ApiMappers.toChatMessageResponse(saved));
    }

    private void sendToParticipants(ChatMessage message, ChatMessageResponse response) {
        Set<String> recipients = new LinkedHashSet<>();
        recipients.add(message.getAppointment().getClient().getEmail());
        recipients.add(message.getAppointment().getLawyerProfile().getUser().getEmail());
        recipients.add(message.getSender().getEmail());
        String destination = "/queue/appointments/" + message.getAppointment().getId();
        recipients.forEach(email -> messagingTemplate.convertAndSendToUser(email, destination, response));
    }
}
