package com.alumniconnect.service;

import com.alumniconnect.dto.ModerationActionRequest;
import com.alumniconnect.dto.SuccessStoryCreateRequest;
import com.alumniconnect.dto.SuccessStoryDto;
import com.alumniconnect.entity.ModerationStatus;
import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.SuccessStory;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.SuccessStoryRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Consent-based alumni success stories; public visibility requires consent + admin approval + verified author. */
@Service
public class SuccessStoryService {

    private final SuccessStoryRepository storyRepository;
    private final AuditService auditService;
    private final EmailService emailService;

    public SuccessStoryService(SuccessStoryRepository storyRepository,
                               AuditService auditService,
                               EmailService emailService) {
        this.storyRepository = storyRepository;
        this.auditService = auditService;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public List<SuccessStoryDto> publicStories() {
        return storyRepository.findByModerationStatusOrderByCreatedAtDesc(ModerationStatus.APPROVED)
                .stream()
                .filter(SuccessStory::isConsentGiven)
                .filter(story -> story.getUser() != null
                        && story.getUser().getVerificationStatus() == VerificationStatus.VERIFIED)
                .map(SuccessStoryDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SuccessStoryDto> myStories(User user) {
        return storyRepository.findByAlumniUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(SuccessStoryDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<SuccessStoryDto> pendingStories() {
        return storyRepository.findByModerationStatusOrderByCreatedAtDesc(ModerationStatus.PENDING)
                .stream().map(SuccessStoryDto::from).toList();
    }

    @Transactional
    public SuccessStoryDto create(SuccessStoryCreateRequest request, User user) {
        if (user.getRole() != Role.ALUMNI) {
            throw new BadRequestException("Only alumni can share success stories.");
        }
        if (!request.consentGiven()) {
            throw new BadRequestException("Explicit consent is required before submitting a story.");
        }
        SuccessStory story = storyRepository.save(SuccessStory.builder()
                .alumniUserId(user.getId())
                .title(request.title().trim())
                .description(request.description().trim())
                .category(request.category() == null || request.category().isBlank()
                        ? "Career" : request.category().trim())
                .consentGiven(true)
                .moderationStatus(ModerationStatus.PENDING)
                .build());
        auditService.record(user.getId(), user.getEmail(), "STORY_SUBMITTED",
                "SUCCESS_STORY", story.getId(), "Consent given; awaiting admin moderation");
        return SuccessStoryDto.from(story);
    }

    @Transactional
    public SuccessStoryDto updateConsent(Long storyId, boolean consentGiven, User user) {
        SuccessStory story = storyRepository.findById(storyId)
                .orElseThrow(() -> new ResourceNotFoundException("Story not found."));
        if (!story.getAlumniUserId().equals(user.getId())) {
            throw new BadRequestException("You can only manage consent for your own story.");
        }
        story.setConsentGiven(consentGiven);
        if (consentGiven && story.getModerationStatus() != ModerationStatus.APPROVED) {
            story.setModerationStatus(ModerationStatus.PENDING);
        }
        SuccessStory saved = storyRepository.save(story);
        auditService.record(user.getId(), user.getEmail(),
                consentGiven ? "STORY_CONSENT_GRANTED" : "STORY_CONSENT_WITHDRAWN",
                "SUCCESS_STORY", storyId, "Author consent updated");
        return SuccessStoryDto.from(saved);
    }

    @Transactional
    public SuccessStoryDto review(Long storyId, ModerationActionRequest request, User admin) {
        if (request.status() != ModerationStatus.APPROVED
                && request.status() != ModerationStatus.REJECTED) {
            throw new BadRequestException("Status must be APPROVED or REJECTED.");
        }
        SuccessStory story = storyRepository.findById(storyId)
                .orElseThrow(() -> new ResourceNotFoundException("Story not found."));
        story.setModerationStatus(request.status());
        story.setModerationReason(request.reason());
        SuccessStory saved = storyRepository.save(story);
        auditService.record(admin.getId(), admin.getEmail(), "STORY_MODERATED",
                "SUCCESS_STORY", storyId, request.status().name());
        if (story.getUser() != null) {
            emailService.send(story.getUser().getEmail(), "AlumniConnect Success Story Update",
                    "Hello " + story.getUser().getFullName() + ",\n\nYour submitted success story '"
                            + story.getTitle() + "' was " + request.status().name().toLowerCase()
                            + ".\n\nRegards,\nAlumniConnect Team");
        }
        return SuccessStoryDto.from(saved);
    }
}
