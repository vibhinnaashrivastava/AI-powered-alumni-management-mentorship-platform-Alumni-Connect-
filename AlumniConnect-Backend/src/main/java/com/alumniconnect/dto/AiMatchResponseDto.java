package com.alumniconnect.dto;

import java.util.List;

public record AiMatchResponseDto(
        String model,
        String engine,
        Integer vectorSize,
        List<Match> matches
) {
    public record Match(
            Long alumniId,
            int semanticScore,
            String aiReason
    ) {
    }
}
