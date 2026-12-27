package com.alumniconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record EventCreateRequest(
        @NotBlank @Size(max = 160) String title,
        @Size(max = 2000) String description,
        @Size(max = 60) String category,
        @Size(max = 160) String location,
        @Size(max = 30) String mode,
        LocalDateTime startAt,
        LocalDateTime endAt
) {}
