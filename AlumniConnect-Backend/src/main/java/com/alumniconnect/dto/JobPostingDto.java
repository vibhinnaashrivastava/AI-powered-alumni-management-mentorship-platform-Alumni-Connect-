package com.alumniconnect.dto;

import com.alumniconnect.entity.JobPosting;
import com.alumniconnect.entity.JobType;
import com.alumniconnect.entity.ModerationStatus;
import java.time.LocalDateTime;

public record JobPostingDto(
        Long id,
        String title,
        String company,
        String location,
        JobType type,
        String description,
        String skills,
        String applyUrl,
        String contactEmail,
        String postedByName,
        String postedByRole,
        long applicationCount,
        boolean applied,
        boolean active,
        ModerationStatus moderationStatus,
        String moderationReason,
        LocalDateTime createdAt
) {
    public static JobPostingDto from(JobPosting j, long applicationCount, boolean applied) {
        return new JobPostingDto(
                j.getId(),
                j.getTitle(),
                j.getCompany(),
                j.getLocation(),
                j.getType(),
                j.getDescription(),
                j.getSkills(),
                j.getApplyUrl(),
                j.getContactEmail(),
                j.getPostedBy() != null ? j.getPostedBy().getFullName() : null,
                j.getPostedBy() != null && j.getPostedBy().getRole() != null ? j.getPostedBy().getRole().name() : null,
                applicationCount,
                applied,
                j.isActive(),
                j.getModerationStatus() == null ? ModerationStatus.APPROVED : j.getModerationStatus(),
                j.getModerationReason(),
                j.getCreatedAt()
        );
    }
}
