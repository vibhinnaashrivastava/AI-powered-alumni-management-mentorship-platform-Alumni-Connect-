package com.alumniconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SuccessStoryCreateRequest(
        @NotBlank(message = "Title is required.") @Size(max = 160) String title,
        @NotBlank(message = "Description is required.") @Size(max = 3000) String description,
        @Size(max = 60) String category,
        boolean consentGiven
) {
}
