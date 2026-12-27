package com.alumniconnect.dto;

import com.alumniconnect.entity.ModerationStatus;
import com.alumniconnect.entity.SuccessStory;
import java.time.LocalDateTime;

public record SuccessStoryDto(
        Long id,
        Long alumniUserId,
        String authorName,
        String initials,
        String batch,
        String title,
        String description,
        String category,
        boolean consentGiven,
        ModerationStatus moderationStatus,
        String moderationReason,
        LocalDateTime createdAt
) {
    public static SuccessStoryDto from(SuccessStory story) {
        String name = story.getUser() != null ? story.getUser().getFullName() : "Alumni";
        String initials = name == null ? "A" : name.trim().lines().findFirst().orElse("A")
                .split("\\s+")[0].substring(0, 1).toUpperCase();
        if (name != null && name.trim().contains(" ")) {
            String[] parts = name.trim().split("\\s+");
            initials = (parts[0].substring(0, 1) + parts[parts.length - 1].substring(0, 1)).toUpperCase();
        }
        Integer year = story.getUser() != null ? story.getUser().getGraduationYear() : null;
        return new SuccessStoryDto(
                story.getId(),
                story.getAlumniUserId(),
                name,
                initials,
                year != null ? "Class of " + year : "Alumni",
                story.getTitle(),
                story.getDescription(),
                story.getCategory(),
                story.isConsentGiven(),
                story.getModerationStatus() == null ? ModerationStatus.PENDING : story.getModerationStatus(),
                story.getModerationReason(),
                story.getCreatedAt()
        );
    }
}
