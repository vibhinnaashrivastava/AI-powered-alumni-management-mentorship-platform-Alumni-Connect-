package com.alumniconnect.dto;

import java.util.List;

public record ModerationQueueDto(
        List<JobPostingDto> jobs,
        List<EventDto> events,
        List<SuccessStoryDto> stories
) {
}
