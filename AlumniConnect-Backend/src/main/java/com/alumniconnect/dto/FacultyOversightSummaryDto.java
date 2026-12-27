package com.alumniconnect.dto;

public record FacultyOversightSummaryDto(
        String departmentCode,
        String departmentName,
        long studentCount,
        long verifiedAlumniCount,
        long pendingAlumniCount,
        long mentorshipRequestCount,
        long pendingMentorshipCount,
        long acceptedMentorshipCount
) {
}
