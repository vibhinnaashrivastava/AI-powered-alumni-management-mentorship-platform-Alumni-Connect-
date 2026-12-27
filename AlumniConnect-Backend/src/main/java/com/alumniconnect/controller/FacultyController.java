package com.alumniconnect.controller;

import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.FacultyOversightSummaryDto;
import com.alumniconnect.dto.FacultyProfileDto;
import com.alumniconnect.dto.FacultyProfileUpdateRequest;
import com.alumniconnect.dto.FacultyStudentDto;
import com.alumniconnect.dto.MentorshipRequestDto;
import com.alumniconnect.service.FacultyService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/faculty")
public class FacultyController {

    private final FacultyService facultyService;

    public FacultyController(FacultyService facultyService) {
        this.facultyService = facultyService;
    }

    @GetMapping("/profile")
    public ApiResponse<FacultyProfileDto> getMyProfile(Authentication authentication) {
        return ApiResponse.of("Faculty profile", facultyService.getMyProfile(authentication));
    }

    @PutMapping("/profile")
    public ApiResponse<FacultyProfileDto> updateMyProfile(
            @Valid @RequestBody FacultyProfileUpdateRequest request,
            Authentication authentication) {
        return ApiResponse.of("Faculty profile updated.",
                facultyService.updateMyProfile(authentication, request));
    }

    @GetMapping("/{userId}/profile")
    public ApiResponse<FacultyProfileDto> getProfileByUserId(
            @PathVariable Long userId, Authentication authentication) {
        return ApiResponse.of("Faculty profile", facultyService.getProfileForUser(userId, authentication));
    }

    @PutMapping("/{userId}/profile")
    public ApiResponse<FacultyProfileDto> updateProfileByUserId(
            @PathVariable Long userId,
            @Valid @RequestBody FacultyProfileUpdateRequest request,
            Authentication authentication) {
        return ApiResponse.of("Faculty profile updated.",
                facultyService.updateProfileForUser(userId, request, authentication));
    }

    @GetMapping("/oversight/summary")
    public ApiResponse<FacultyOversightSummaryDto> getOversightSummary(Authentication authentication) {
        return ApiResponse.of("Department oversight summary",
                facultyService.getOversightSummary(authentication));
    }

    @GetMapping("/oversight/students")
    public ApiResponse<List<FacultyStudentDto>> getOversightStudents(Authentication authentication) {
        return ApiResponse.of("Department students",
                facultyService.getOversightStudents(authentication));
    }

    @GetMapping("/oversight/mentorship")
    public ApiResponse<List<MentorshipRequestDto>> getOversightMentorship(Authentication authentication) {
        return ApiResponse.of("Department mentorship requests",
                facultyService.getOversightMentorship(authentication));
    }
}
