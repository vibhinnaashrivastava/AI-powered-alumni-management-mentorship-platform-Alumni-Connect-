package com.alumniconnect.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record AiGuidanceRequestDto(
        String question,
        Integer topK
) {
}
