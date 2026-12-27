package com.alumniconnect.dto;

import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;

public record UserDto(
        Long id,
        String fullName,
        String email,
        Role role,
        String department,
        String departmentName,
        Integer graduationYear,
        String collegeCode,
        VerificationStatus verificationStatus,
        boolean verified,
        boolean emailVerified
) {
    public static UserDto from(User user, String departmentName) {
        return new UserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getDepartmentCode(),
                departmentName,
                user.getGraduationYear(),
                user.getCollegeCode(),
                user.getVerificationStatus(),
                user.getVerificationStatus() == VerificationStatus.VERIFIED,
                user.isEmailVerified()
        );
    }
}
