package com.alumniconnect.dto;

import com.alumniconnect.entity.FacultyProfile;
import com.alumniconnect.entity.User;
import java.time.LocalDateTime;

public record FacultyProfileDto(
        Long id,
        Long userId,
        String fullName,
        String email,
        String designation,
        String departmentCode,
        String departmentName,
        String officeLocation,
        String officeHours,
        String specialization,
        String bio,
        String profileImage,
        LocalDateTime createdAt
) {
    public static FacultyProfileDto from(FacultyProfile profile, String departmentName) {
        User user = profile.getUser();
        return new FacultyProfileDto(
                profile.getId(),
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                profile.getDesignation(),
                profile.getDepartmentCode() != null ? profile.getDepartmentCode() : user.getDepartmentCode(),
                departmentName,
                profile.getOfficeLocation(),
                profile.getOfficeHours(),
                profile.getSpecialization(),
                profile.getBio(),
                profile.getProfileImage(),
                profile.getCreatedAt()
        );
    }

    public static FacultyProfileDto fromUser(User user, String departmentName) {
        return new FacultyProfileDto(
                null,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                null,
                user.getDepartmentCode(),
                departmentName,
                null,
                null,
                null,
                null,
                null,
                null
        );
    }
}
