package com.alumniconnect.controller;

import com.alumniconnect.dto.AdminStatsDto;
import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.UserDto;
import com.alumniconnect.dto.VerificationActionRequest;
import com.alumniconnect.service.AdminService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/verification/pending")
    public ApiResponse<List<UserDto>> getPendingVerifications() {
        return ApiResponse.of("Pending verification requests", adminService.getPendingVerifications());
    }

    @PutMapping("/verification/{userId}")
    public ApiResponse<UserDto> reviewVerification(
            @PathVariable Long userId,
            @Valid @RequestBody VerificationActionRequest request) {
        return ApiResponse.of("Verification status updated.",
                adminService.reviewVerification(userId, request));
    }

    @GetMapping("/stats")
    public ApiResponse<AdminStatsDto> getStats() {
        return ApiResponse.of("Platform statistics", adminService.getStats());
    }
}
