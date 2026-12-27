package com.alumniconnect.dto;

import com.alumniconnect.entity.AlumniProfile;
import com.alumniconnect.entity.VerificationStatus;
import java.util.List;

public record AlumniProfileDto(
        Long id,
        Long userId,
        String fullName,
        String email,
        String department,
        String departmentName,
        Integer graduationYear,
        String collegeCode,
        String jobTitle,
        String currentJobTitle,
        String company,
        String industry,
        String degree,
        String location,
        List<String> skills,
        String bio,
        String linkedinUrl,
        String portfolioUrl,
        String githubUrl,
        String profileImage,
        String mentorshipAreas,
        boolean availableForMentorship,
        VerificationStatus verificationStatus,
        boolean verified
) {
    public static AlumniProfileDto from(AlumniProfile profile, String departmentName) {
        var user = profile.getUser();
        return new AlumniProfileDto(
                profile.getId(),
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getDepartmentCode(),
                departmentName,
                user.getGraduationYear(),
                user.getCollegeCode(),
                profile.getCurrentJobTitle(),
                profile.getCurrentJobTitle(),
                profile.getCompany(),
                profile.getIndustry(),
                profile.getDegree(),
                profile.getLocation(),
                profile.getSkills() == null ? List.of() : profile.getSkills(),
                profile.getBio(),
                profile.getLinkedinUrl(),
                profile.getPortfolioUrl(),
                profile.getGithubUrl(),
                profile.getProfileImage(),
                profile.getMentorshipAreas(),
                profile.isAvailableForMentorship(),
                user.getVerificationStatus(),
                user.getVerificationStatus() == VerificationStatus.VERIFIED
        );
    }
}
