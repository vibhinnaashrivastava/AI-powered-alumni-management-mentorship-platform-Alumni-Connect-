package com.alumniconnect.dto;

import com.alumniconnect.entity.MentorshipRequestStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MentorshipRequestActionRequest(
        @NotNull(message = "Status is required.")
        MentorshipRequestStatus status,

        @Size(max = 500, message = "Response note must be at most 500 characters.")
        String responseNote
) {
}
