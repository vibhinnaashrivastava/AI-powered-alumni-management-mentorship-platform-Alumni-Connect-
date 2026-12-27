package com.alumniconnect.dto;

public record AiStatusDto(
        boolean enabled,
        boolean available,
        String model,
        String engine,
        String strategy,
        Long embeddingCacheRows
) {
}
