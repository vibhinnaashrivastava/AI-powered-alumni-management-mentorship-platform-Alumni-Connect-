package com.alumniconnect.controller;

import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.JobApplicationDto;
import com.alumniconnect.dto.JobApplicationRequest;
import com.alumniconnect.dto.JobPostingCreateRequest;
import com.alumniconnect.dto.JobPostingDto;
import com.alumniconnect.entity.User;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.JobService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/jobs")
public class JobController {

    private final JobService jobService;
    private final CurrentUser currentUser;

    public JobController(JobService jobService, CurrentUser currentUser) {
        this.jobService = jobService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public ApiResponse<List<JobPostingDto>> list(Authentication authentication) {
        Long userId = null;
        if (authentication != null && authentication.isAuthenticated()
                && !"anonymousUser".equals(authentication.getPrincipal())) {
            try { userId = currentUser.get(authentication).getId(); } catch (Exception ignored) {}
        }
        return ApiResponse.of("Jobs", jobService.listJobs(userId));
    }

    @PostMapping
    public ApiResponse<JobPostingDto> create(@Valid @RequestBody JobPostingCreateRequest request, Authentication authentication) {
        User user = currentUser.get(authentication);
        return ApiResponse.of("Job posted.", jobService.create(request, user));
    }

    @PostMapping("/{id}/apply")
    public ApiResponse<JobPostingDto> apply(@PathVariable Long id,
                                            @RequestBody(required = false) JobApplicationRequest request,
                                            Authentication authentication) {
        User user = currentUser.get(authentication);
        return ApiResponse.of("Application submitted.", jobService.apply(id, user, request));
    }

    @GetMapping("/my-applications")
    public ApiResponse<List<JobApplicationDto>> myApplications(Authentication authentication) {
        User user = currentUser.get(authentication);
        return ApiResponse.of("My applications", jobService.myApplications(user.getId()));
    }
}
