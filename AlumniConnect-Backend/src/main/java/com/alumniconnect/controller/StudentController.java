package com.alumniconnect.controller;

import com.alumniconnect.dto.StudentProfileUpdateRequest;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.StudentProfileService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/student")
public class StudentController {

    private final StudentProfileService studentProfileService;
    private final CurrentUser currentUser;

    public StudentController(StudentProfileService studentProfileService, CurrentUser currentUser) {
        this.studentProfileService = studentProfileService;
        this.currentUser = currentUser;
    }

    @GetMapping("/me/profile")
    public StudentProfileUpdateRequest getMyProfile(Authentication authentication) {
        return studentProfileService.getOwnProfile(currentUser.get(authentication).getId());
    }

    @PutMapping("/me/profile")
    public StudentProfileUpdateRequest updateMyProfile(
            @RequestBody StudentProfileUpdateRequest request,
            Authentication authentication) {
        return studentProfileService.updateOwnProfile(currentUser.get(authentication).getId(), request);
    }
}
