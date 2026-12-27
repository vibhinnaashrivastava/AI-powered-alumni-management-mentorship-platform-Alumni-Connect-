package com.alumniconnect.dto;

import jakarta.validation.constraints.Size;
import java.util.List;

public record ProfileUpdateRequest(
        @Size(min = 2, max = 120) String fullName,
        String department,
        Integer graduationYear,
        String currentJobTitle,
        String company,
        String industry,
        String degree,
        String location,
        List<@Size(max = 80) String> skills,
        @Size(max = 1000) String bio,
        String linkedinUrl,
        String portfolioUrl,
        String githubUrl,
        String mentorshipAreas,
        Boolean availableForMentorship,
        String profileImage
) {
}
