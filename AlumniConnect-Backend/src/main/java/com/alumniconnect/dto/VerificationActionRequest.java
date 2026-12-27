package com.alumniconnect.dto;

import com.alumniconnect.entity.VerificationStatus;
import jakarta.validation.constraints.NotNull;

public record VerificationActionRequest(@NotNull VerificationStatus status) {
}
