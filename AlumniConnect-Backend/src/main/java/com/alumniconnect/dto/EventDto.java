package com.alumniconnect.dto;

import com.alumniconnect.entity.Event;
import com.alumniconnect.entity.ModerationStatus;
import java.time.LocalDateTime;

public record EventDto(
        Long id,
        String title,
        String description,
        String category,
        String location,
        String mode,
        LocalDateTime startAt,
        LocalDateTime endAt,
        String createdByName,
        long registrationCount,
        boolean registered,
        boolean active,
        ModerationStatus moderationStatus,
        String moderationReason
) {
    public static EventDto from(Event e, long registrationCount, boolean registered) {
        return new EventDto(
                e.getId(),
                e.getTitle(),
                e.getDescription(),
                e.getCategory(),
                e.getLocation(),
                e.getMode(),
                e.getStartAt(),
                e.getEndAt(),
                e.getCreatedBy() != null ? e.getCreatedBy().getFullName() : null,
                registrationCount,
                registered,
                e.isActive(),
                e.getModerationStatus() == null ? ModerationStatus.APPROVED : e.getModerationStatus(),
                e.getModerationReason()
        );
    }
}
