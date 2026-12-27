package com.alumniconnect.dto;

import com.alumniconnect.entity.JobApplication;
import com.alumniconnect.entity.JobType;
import java.time.LocalDateTime;

public record JobApplicationDto(
        Long id,
        Long jobId,
        String jobTitle,
        String company,
        JobType type,
        String note,
        LocalDateTime createdAt
) {
    public static JobApplicationDto from(JobApplication a) {
        return new JobApplicationDto(
                a.getId(),
                a.getJob().getId(),
                a.getJob().getTitle(),
                a.getJob().getCompany(),
                a.getJob().getType(),
                a.getNote(),
                a.getCreatedAt()
        );
    }
}
