package com.alumniconnect.dto;

import com.alumniconnect.entity.ModerationStatus;
import jakarta.validation.constraints.NotNull;

public record ModerationActionRequest(
        @NotNull(message = "Moderation status is required.") ModerationStatus status,
        String reason
) {
}
