package com.alumniconnect.dto;

import com.alumniconnect.entity.MentorshipMessage;
import java.time.LocalDateTime;

public record MentorshipMessageDto(
        Long id,
        Long requestId,
        Long senderUserId,
        String senderName,
        String senderRole,
        String message,
        LocalDateTime createdAt
) {
    public static MentorshipMessageDto from(MentorshipMessage m) {
        return new MentorshipMessageDto(
                m.getId(),
                m.getRequest().getId(),
                m.getSender().getId(),
                m.getSender().getFullName(),
                m.getSender().getRole() == null ? null : m.getSender().getRole().name(),
                m.getMessage(),
                m.getCreatedAt()
        );
    }
}
