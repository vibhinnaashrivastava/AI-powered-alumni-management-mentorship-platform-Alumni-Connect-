package com.alumniconnect.controller;

import com.alumniconnect.dto.AlumniProfileDto;
import com.alumniconnect.dto.DirectoryResponse;
import com.alumniconnect.dto.ProfileUpdateRequest;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.AlumniService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/alumni")
public class AlumniController {

    private final AlumniService alumniService;
    private final CurrentUser currentUser;

    public AlumniController(AlumniService alumniService, CurrentUser currentUser) {
        this.alumniService = alumniService;
        this.currentUser = currentUser;
    }

    @GetMapping("/directory")
    public DirectoryResponse<AlumniProfileDto> getDirectory(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer graduationYear,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String company,
            @RequestParam(required = false) String industry,
            @RequestParam(required = false) String designation,
            @RequestParam(required = false) String skill,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int size) {
        return alumniService.getDirectory(search, department, graduationYear, location,
                company, industry, designation, skill, page, size);
    }

    @GetMapping("/{id}")
    public AlumniProfileDto getProfile(@PathVariable Long id) {
        return alumniService.getPublicProfile(id);
    }

    @GetMapping("/me/profile")
    public AlumniProfileDto getMyProfile(Authentication authentication) {
        return alumniService.getByUserId(currentUser.get(authentication).getId());
    }

    @PutMapping("/me/profile")
    public AlumniProfileDto updateMyProfile(
            @Valid @RequestBody ProfileUpdateRequest request,
            Authentication authentication) {
        return alumniService.updateOwnProfile(currentUser.get(authentication).getId(), request);
    }
}
