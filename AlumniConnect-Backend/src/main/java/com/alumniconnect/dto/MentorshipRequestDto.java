package com.alumniconnect.dto;

import com.alumniconnect.entity.MentorshipRequest;
import com.alumniconnect.entity.MentorshipRequestStatus;
import java.time.LocalDateTime;

public record MentorshipRequestDto(
        Long id,
        Long studentUserId,
        String studentName,
        String studentEmail,
        String studentDepartment,
        Long alumniUserId,
        String alumniName,
        String alumniEmail,
        String alumniDepartment,
        String alumniCurrentJobTitle,
        String alumniCompany,
        String careerGoalSnapshot,
        String message,
        MentorshipRequestStatus status,
        String responseNote,
        LocalDateTime createdAt,
        LocalDateTime respondedAt
) {
    public static MentorshipRequestDto from(MentorshipRequest request) {
        var student = request.getStudent();
        var alumni = request.getAlumni();
        return new MentorshipRequestDto(
                request.getId(),
                student.getId(),
                student.getFullName(),
                student.getEmail(),
                student.getDepartmentCode(),
                alumni.getId(),
                alumni.getFullName(),
                alumni.getEmail(),
                alumni.getDepartmentCode(),
                null,
                null,
                request.getCareerGoalSnapshot(),
                request.getMessage(),
                request.getStatus(),
                request.getResponseNote(),
                request.getCreatedAt(),
                request.getRespondedAt()
        );
    }
}
