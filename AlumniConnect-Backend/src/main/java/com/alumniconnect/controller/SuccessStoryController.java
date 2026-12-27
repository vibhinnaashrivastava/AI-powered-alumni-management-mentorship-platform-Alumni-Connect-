package com.alumniconnect.controller;

import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.SuccessStoryCreateRequest;
import com.alumniconnect.dto.SuccessStoryDto;
import com.alumniconnect.entity.User;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.SuccessStoryService;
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
@RequestMapping("/api/v1/stories")
public class SuccessStoryController {

    private final SuccessStoryService storyService;
    private final CurrentUser currentUser;

    public SuccessStoryController(SuccessStoryService storyService, CurrentUser currentUser) {
        this.storyService = storyService;
        this.currentUser = currentUser;
    }

    public record ConsentUpdateRequest(boolean consentGiven) {
    }

    @GetMapping
    public ApiResponse<List<SuccessStoryDto>> publicStories() {
        return ApiResponse.of("Approved consented alumni success stories", storyService.publicStories());
    }

    @GetMapping("/mine")
    public ApiResponse<List<SuccessStoryDto>> myStories(Authentication authentication) {
        return ApiResponse.of("My success stories",
                storyService.myStories(currentUser.get(authentication)));
    }

    @PostMapping
    public ApiResponse<SuccessStoryDto> create(@Valid @RequestBody SuccessStoryCreateRequest request,
                                               Authentication authentication) {
        return ApiResponse.of("Story submitted for moderation.",
                storyService.create(request, currentUser.get(authentication)));
    }

    @PutMapping("/{id}/consent")
    public ApiResponse<SuccessStoryDto> updateConsent(@PathVariable Long id,
                                                      @RequestBody ConsentUpdateRequest request,
                                                      Authentication authentication) {
        return ApiResponse.of("Consent preference updated.",
                storyService.updateConsent(id, request.consentGiven(), currentUser.get(authentication)));
    }
}
