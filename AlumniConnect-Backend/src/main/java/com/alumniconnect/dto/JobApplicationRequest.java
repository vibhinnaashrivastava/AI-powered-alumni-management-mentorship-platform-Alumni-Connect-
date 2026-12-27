package com.alumniconnect.dto;

import jakarta.validation.constraints.Size;

public record JobApplicationRequest(
        @Size(max = 1000) String note
) {}
