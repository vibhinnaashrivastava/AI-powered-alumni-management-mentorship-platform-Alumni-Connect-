package com.alumniconnect.dto;

import jakarta.validation.constraints.Size;

public record FacultyProfileUpdateRequest(
        @Size(max = 120) String designation,
        String departmentCode,
        @Size(max = 120) String officeLocation,
        @Size(max = 120) String officeHours,
        @Size(max = 500) String specialization,
        @Size(max = 1000) String bio,
        @Size(max = 255) String profileImage
) {
}
