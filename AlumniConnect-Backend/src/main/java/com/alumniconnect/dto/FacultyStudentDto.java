package com.alumniconnect.dto;

import com.alumniconnect.entity.StudentProfile;
import com.alumniconnect.entity.User;
import java.util.List;

public record FacultyStudentDto(
        Long userId,
        String fullName,
        String email,
        String department,
        Integer graduationYear,
        String collegeCode,
        String careerGoal,
        String preferredIndustry,
        String interests,
        String currentYear,
        List<String> skills
) {
    public static FacultyStudentDto from(User user, StudentProfile profile) {
        return new FacultyStudentDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getDepartmentCode(),
                user.getGraduationYear(),
                user.getCollegeCode(),
                profile != null ? profile.getCareerGoal() : null,
                profile != null ? profile.getPreferredIndustry() : null,
                profile != null ? profile.getInterests() : null,
                profile != null ? profile.getCurrentYear() : null,
                profile != null && profile.getSkills() != null ? profile.getSkills() : List.of()
        );
    }
}
