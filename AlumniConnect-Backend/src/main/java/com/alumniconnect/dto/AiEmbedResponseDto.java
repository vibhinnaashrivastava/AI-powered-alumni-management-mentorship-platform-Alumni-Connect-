package com.alumniconnect.dto;

import java.util.List;

public record AiEmbedResponseDto(
        String model,
        String engine,
        int vectorSize,
        List<List<Float>> vectors
) {
}
