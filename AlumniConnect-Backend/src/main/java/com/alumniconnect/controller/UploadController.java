package com.alumniconnect.controller;

import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.service.FileStorageService;
import java.util.Map;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/uploads")
public class UploadController {

    private final FileStorageService fileStorageService;

    public UploadController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/profile-photo")
    public ApiResponse<Map<String, String>> uploadProfilePhoto(
            @RequestParam("file") MultipartFile file) {
        FileStorageService.StoredPhoto photo = fileStorageService.store(file);
        return ApiResponse.of("Profile photo uploaded successfully.",
                Map.of("url", photo.url(), "provider", photo.provider()));
    }
}
