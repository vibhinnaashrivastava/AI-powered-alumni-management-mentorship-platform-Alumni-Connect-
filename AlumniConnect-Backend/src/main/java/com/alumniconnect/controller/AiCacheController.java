package com.alumniconnect.controller;

import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.AiEmbeddingCacheService;
import com.alumniconnect.service.AuditService;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Admin visibility & manual refresh for the MySQL embedding cache. */
@RestController
@RequestMapping("/api/v1/ai/cache")
public class AiCacheController {

    private final AiEmbeddingCacheService cacheService;
    private final AuditService auditService;
    private final CurrentUser currentUser;

    public AiCacheController(AiEmbeddingCacheService cacheService,
                             AuditService auditService,
                             CurrentUser currentUser) {
        this.cacheService = cacheService;
        this.auditService = auditService;
        this.currentUser = currentUser;
    }

    @GetMapping("/stats")
    public ApiResponse<Map<String, Object>> stats() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("rows", cacheService.count());
        data.put("model", "sentence-transformers/all-MiniLM-L6-v2");
        data.put("storage", "MySQL table ai_embedding_cache");
        return ApiResponse.of("Embedding cache stats", data);
    }

    @PostMapping("/clear")
    public ApiResponse<Map<String, Object>> clear(Authentication authentication) {
        long removed = cacheService.invalidateAll();
        try {
            var actor = currentUser.get(authentication);
            auditService.record(actor.getId(), actor.getEmail(), "AI_CACHE_CLEARED",
                    "AI_EMBEDDING_CACHE", null, "Removed " + removed + " vectors");
        } catch (Exception ignored) {
            auditService.record(null, "admin", "AI_CACHE_CLEARED",
                    "AI_EMBEDDING_CACHE", null, "Removed " + removed + " vectors");
        }
        return ApiResponse.of("Embedding cache cleared", Map.of("removed", removed));
    }
}
