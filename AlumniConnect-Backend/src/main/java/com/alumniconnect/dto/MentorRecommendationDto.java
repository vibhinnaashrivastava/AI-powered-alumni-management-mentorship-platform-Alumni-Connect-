package com.alumniconnect.dto;

import java.util.List;

public record MentorRecommendationDto(
        Long alumniId,
        Long userId,
        String fullName,
        String department,
        Integer graduationYear,
        String currentJobTitle,
        String company,
        String industry,
        String location,
        List<String> skills,
        String mentorshipAreas,
        boolean availableForMentorship,
        int matchScore,
        List<String> reasons,
        Integer aiScore,
        String matchEngine,
        String aiReason
) {
}
