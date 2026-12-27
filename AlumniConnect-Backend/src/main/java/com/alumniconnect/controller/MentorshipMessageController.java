package com.alumniconnect.controller;

import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.MentorshipMessageCreateRequest;
import com.alumniconnect.dto.MentorshipMessageDto;
import com.alumniconnect.dto.MentorshipRequestDto;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.MentorshipMessageService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/mentorship/requests")
public class MentorshipMessageController {

    private final MentorshipMessageService mentorshipMessageService;
    private final CurrentUser currentUser;

    public MentorshipMessageController(MentorshipMessageService mentorshipMessageService, CurrentUser currentUser) {
        this.mentorshipMessageService = mentorshipMessageService;
        this.currentUser = currentUser;
    }

    @GetMapping("/{id}")
    public ApiResponse<MentorshipRequestDto> getRequest(@PathVariable Long id, Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("Mentorship request", mentorshipMessageService.getRequestForParticipant(id, userId));
    }

    @GetMapping("/{id}/messages")
    public ApiResponse<List<MentorshipMessageDto>> getMessages(@PathVariable Long id, Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("Mentorship messages", mentorshipMessageService.getMessages(id, userId));
    }

    @PostMapping("/{id}/messages")
    public ApiResponse<MentorshipMessageDto> sendMessage(
            @PathVariable Long id,
            @Valid @RequestBody MentorshipMessageCreateRequest request,
            Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("Message sent.", mentorshipMessageService.sendMessage(id, userId, request));
    }
}
