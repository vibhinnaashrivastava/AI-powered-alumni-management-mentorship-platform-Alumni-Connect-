package com.alumniconnect.dto;

import java.util.List;

public record AiGuidanceResponseDto(
        String answer,
        List<Source> sources,
        String mode,
        int retrievedCount,
        String model,
        String engine,
        Integer vectorSize,
        String disclaimer,
        List<String> topics
) {
    public record Source(
            String title,
            String section,
            String snippet,
            int score
    ) {
    }
}
