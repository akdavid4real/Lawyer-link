package com.lawyerlink.chat;

import com.lawyerlink.chat.dto.ChatMessageRequest;
import com.lawyerlink.chat.dto.ChatMessageResponse;
import com.lawyerlink.common.ApiMappers;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    @GetMapping("/{appointmentId}")
    public List<ChatMessageResponse> messages(@PathVariable Long appointmentId) {
        return chatService.messages(appointmentId).stream()
            .map(ApiMappers::toChatMessageResponse)
            .toList();
    }

    @PostMapping
    public ChatMessageResponse send(@RequestBody ChatMessageRequest request) {
        ChatMessage saved = chatService.save(request);
        ChatMessageResponse response = ApiMappers.toChatMessageResponse(saved);
        messagingTemplate.convertAndSend("/topic/appointments/" + request.appointmentId(), response);
        return response;
    }

    @MessageMapping("/chat.send")
    public void sendRealtime(ChatMessageRequest request) {
        ChatMessage saved = chatService.save(request);
        messagingTemplate.convertAndSend("/topic/appointments/" + request.appointmentId(), ApiMappers.toChatMessageResponse(saved));
    }
}
