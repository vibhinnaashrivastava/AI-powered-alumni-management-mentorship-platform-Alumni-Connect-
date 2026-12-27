package com.alumniconnect.dto;

public record AiHealthDto(
        String status,
        String model,
        String engine,
        Integer vectorSize,
        Boolean loaded
) {
}
