package com.alumniconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GuidanceAskRequest(
        @NotBlank(message = "Question is required")
        @Size(min = 3, max = 1000, message = "Question must be between 3 and 1000 characters")
        String question,
        Integer topK
) {
}
