package com.alumniconnect.dto;

import com.alumniconnect.entity.JobType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record JobPostingCreateRequest(
        @NotBlank @Size(max = 160) String title,
        @NotBlank @Size(max = 160) String company,
        @Size(max = 120) String location,
        @NotNull JobType type,
        @Size(max = 3000) String description,
        @Size(max = 500) String skills,
        @Size(max = 500) String applyUrl,
        @Size(max = 160) String contactEmail
) {}
