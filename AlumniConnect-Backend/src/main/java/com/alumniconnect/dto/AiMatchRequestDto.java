package com.alumniconnect.dto;

import java.util.List;

public record AiMatchRequestDto(
        Student student,
        List<Candidate> candidates
) {
    public record Student(
            String careerGoal,
            String preferredIndustry,
            String interests,
            List<String> skills,
            String department,
            List<Float> vector
    ) {
    }

    public record Candidate(
            Long alumniId,
            String text,
            List<String> skills,
            String department,
            List<Float> vector
    ) {
    }
}
