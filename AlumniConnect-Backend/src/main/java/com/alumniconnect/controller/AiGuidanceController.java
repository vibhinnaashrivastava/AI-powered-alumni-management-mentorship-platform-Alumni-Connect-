package com.alumniconnect.controller;

import com.alumniconnect.dto.AiGuidanceResponseDto;
import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.GuidanceAskRequest;
import com.alumniconnect.service.AiGuidanceService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ai/guidance")
public class AiGuidanceController {

    private final AiGuidanceService aiGuidanceService;

    public AiGuidanceController(AiGuidanceService aiGuidanceService) {
        this.aiGuidanceService = aiGuidanceService;
    }

    @GetMapping("/topics")
    public ApiResponse<List<String>> topics() {
        return ApiResponse.of("Suggested career guidance topics", aiGuidanceService.topics());
    }

    @PostMapping("/ask")
    public ApiResponse<AiGuidanceResponseDto> ask(@Valid @RequestBody GuidanceAskRequest request) {
        return ApiResponse.of("Career guidance", aiGuidanceService.ask(request.question(), request.topK()));
    }
}
