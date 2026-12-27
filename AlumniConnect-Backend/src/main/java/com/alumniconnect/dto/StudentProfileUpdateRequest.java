package com.alumniconnect.dto;

import java.util.List;

public record StudentProfileUpdateRequest(
        String careerGoal,
        String preferredIndustry,
        String interests,
        String currentYear,
        List<String> skills
) {
}
