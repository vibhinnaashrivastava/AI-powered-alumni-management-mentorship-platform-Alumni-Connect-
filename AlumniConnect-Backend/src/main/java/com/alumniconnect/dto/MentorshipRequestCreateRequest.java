package com.alumniconnect.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MentorshipRequestCreateRequest(
        @NotNull(message = "Alumni ID is required.")
        Long alumniId,

        @Size(max = 1000, message = "Message must be at most 1000 characters.")
        String message
) {
}
