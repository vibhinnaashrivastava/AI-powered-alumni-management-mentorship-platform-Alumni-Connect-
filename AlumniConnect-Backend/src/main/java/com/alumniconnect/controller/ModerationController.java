package com.alumniconnect.controller;

import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.EventDto;
import com.alumniconnect.dto.JobPostingDto;
import com.alumniconnect.dto.ModerationActionRequest;
import com.alumniconnect.dto.ModerationQueueDto;
import com.alumniconnect.dto.SuccessStoryDto;
import com.alumniconnect.entity.User;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.ModerationService;
import com.alumniconnect.service.SuccessStoryService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/moderation")
public class ModerationController {

    private final ModerationService moderationService;
    private final SuccessStoryService storyService;
    private final CurrentUser currentUser;

    public ModerationController(ModerationService moderationService,
                                SuccessStoryService storyService,
                                CurrentUser currentUser) {
        this.moderationService = moderationService;
        this.storyService = storyService;
        this.currentUser = currentUser;
    }

    @GetMapping("/pending")
    public ApiResponse<ModerationQueueDto> pending() {
        return ApiResponse.of("Pending moderation queue", moderationService.pendingQueue());
    }

    @PutMapping("/jobs/{id}")
    public ApiResponse<JobPostingDto> reviewJob(@PathVariable Long id,
                                                @Valid @RequestBody ModerationActionRequest request,
                                                Authentication authentication) {
        User admin = currentUser.get(authentication);
        return ApiResponse.of("Job moderation updated.",
                moderationService.reviewJob(id, request, admin));
    }

    @PutMapping("/events/{id}")
    public ApiResponse<EventDto> reviewEvent(@PathVariable Long id,
                                             @Valid @RequestBody ModerationActionRequest request,
                                             Authentication authentication) {
        User admin = currentUser.get(authentication);
        return ApiResponse.of("Event moderation updated.",
                moderationService.reviewEvent(id, request, admin));
    }

    @PutMapping("/stories/{id}")
    public ApiResponse<SuccessStoryDto> reviewStory(@PathVariable Long id,
                                                    @Valid @RequestBody ModerationActionRequest request,
                                                    Authentication authentication) {
        User admin = currentUser.get(authentication);
        return ApiResponse.of("Story moderation updated.",
                storyService.review(id, request, admin));
    }
}
