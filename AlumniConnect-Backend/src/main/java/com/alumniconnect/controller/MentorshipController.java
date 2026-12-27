package com.alumniconnect.controller;

import com.alumniconnect.dto.AiStatusDto;
import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.MentorRecommendationDto;
import com.alumniconnect.dto.MentorshipRequestActionRequest;
import com.alumniconnect.dto.MentorshipRequestCreateRequest;
import com.alumniconnect.dto.MentorshipRequestDto;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.AiEmbeddingCacheService;
import com.alumniconnect.service.AiMatchingService;
import com.alumniconnect.service.MentorshipService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/mentorship")
public class MentorshipController {

    private final MentorshipService mentorshipService;
    private final AiMatchingService aiMatchingService;
    private final AiEmbeddingCacheService aiEmbeddingCacheService;
    private final CurrentUser currentUser;

    public MentorshipController(
            MentorshipService mentorshipService,
            AiMatchingService aiMatchingService,
            AiEmbeddingCacheService aiEmbeddingCacheService,
            CurrentUser currentUser) {
        this.mentorshipService = mentorshipService;
        this.aiMatchingService = aiMatchingService;
        this.aiEmbeddingCacheService = aiEmbeddingCacheService;
        this.currentUser = currentUser;
    }

    @GetMapping("/ai-status")
    public ApiResponse<AiStatusDto> aiStatus() {
        AiStatusDto status = aiMatchingService.status();
        return ApiResponse.of("AI matching engine status", new AiStatusDto(
                status.enabled(), status.available(), status.model(), status.engine(),
                status.strategy(), aiEmbeddingCacheService.count()));
    }

    @GetMapping("/recommendations")
    public ApiResponse<List<MentorRecommendationDto>> recommendations(Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("Mentor recommendations", mentorshipService.recommendMentors(userId));
    }

    @PostMapping("/requests")
    public ApiResponse<MentorshipRequestDto> create(
            @Valid @RequestBody MentorshipRequestCreateRequest request,
            Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("Mentorship request sent.", mentorshipService.createRequest(userId, request));
    }

    @GetMapping("/requests/my")
    public ApiResponse<List<MentorshipRequestDto>> myRequests(Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("My mentorship requests", mentorshipService.myRequests(userId));
    }

    @GetMapping("/requests/inbox")
    public ApiResponse<List<MentorshipRequestDto>> inbox(Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("Mentorship inbox", mentorshipService.inbox(userId));
    }

    @PutMapping("/requests/{id}")
    public ApiResponse<MentorshipRequestDto> respond(
            @PathVariable Long id,
            @Valid @RequestBody MentorshipRequestActionRequest request,
            Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("Mentorship request updated.", mentorshipService.respond(userId, id, request));
    }
}
