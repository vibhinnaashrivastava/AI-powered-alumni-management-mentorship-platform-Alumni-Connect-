package com.alumniconnect.service;

import com.alumniconnect.config.AiServiceProperties;
import com.alumniconnect.dto.AiEmbedRequestDto;
import com.alumniconnect.dto.AiEmbedResponseDto;
import com.alumniconnect.dto.AiMatchRequestDto;
import com.alumniconnect.dto.AiHealthDto;
import com.alumniconnect.dto.AiMatchResponseDto;
import com.alumniconnect.dto.AiStatusDto;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

/**
 * Client for semantic mentor matching on the local FastAPI service.
 * Never throws to callers: if the AI service is disabled, unreachable or slow,
 * an empty map is returned and MentorshipService falls back to rule-based matching.
 */
@Service
public class AiMatchingService {

    private static final Logger log = LoggerFactory.getLogger(AiMatchingService.class);
    private static final String DEFAULT_MODEL = "all-MiniLM-L6-v2";
    private static final String DEFAULT_ENGINE = "fastembed-onnx";

    private final AiServiceProperties properties;
    private final RestClient restClient;
    private volatile boolean lastAvailable = false;
    private volatile String model = DEFAULT_MODEL;
    private volatile String engine = DEFAULT_ENGINE;

    public AiMatchingService(AiServiceProperties properties) {
        this.properties = properties;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(properties.getConnectTimeoutMs());
        factory.setReadTimeout(properties.getReadTimeoutMs());
        this.restClient = RestClient.builder()
                .baseUrl(properties.getBaseUrl())
                .requestFactory(factory)
                .build();
    }

    public Map<Long, AiMatchResponseDto.Match> match(AiMatchRequestDto request) {
        if (!properties.isEnabled() || request.candidates() == null || request.candidates().isEmpty()) {
            lastAvailable = false;
            return Map.of();
        }
        try {
            AiMatchResponseDto response = restClient.post()
                    .uri("/match")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(AiMatchResponseDto.class);
            if (response == null || response.matches() == null || response.matches().isEmpty()) {
                lastAvailable = false;
                return Map.of();
            }
            if (response.model() != null && !response.model().isBlank()) {
                model = response.model();
            }
            if (response.engine() != null && !response.engine().isBlank()) {
                engine = response.engine();
            }
            lastAvailable = true;
            return response.matches().stream()
                    .collect(Collectors.toMap(AiMatchResponseDto.Match::alumniId, Function.identity(), (a, b) -> a));
        } catch (Exception ex) {
            lastAvailable = false;
            log.warn("AI service unavailable at {}; using rule-based fallback: {}",
                    properties.getBaseUrl(), ex.getMessage());
            return Map.of();
        }
    }

    /**
     * Compute embeddings via FastAPI /embed for cache misses.
     * Returns null when AI is disabled/unreachable; callers then degrade gracefully.
     */
    public AiEmbedResponseDto embed(List<String> texts) {
        if (!properties.isEnabled() || texts == null || texts.isEmpty()) {
            return null;
        }
        try {
            AiEmbedResponseDto response = restClient.post()
                    .uri("/embed")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new AiEmbedRequestDto(texts))
                    .retrieve()
                    .body(AiEmbedResponseDto.class);
            if (response != null && response.model() != null && !response.model().isBlank()) {
                model = response.model();
            }
            if (response != null && response.engine() != null && !response.engine().isBlank()) {
                engine = response.engine();
            }
            lastAvailable = response != null && response.vectors() != null;
            return response;
        } catch (Exception ex) {
            lastAvailable = false;
            log.warn("AI /embed unavailable at {}; cache not updated: {}",
                    properties.getBaseUrl(), ex.getMessage());
            return null;
        }
    }

    public AiStatusDto status() {
        boolean available = false;
        if (properties.isEnabled()) {
            try {
                AiHealthDto health = restClient.get()
                        .uri("/health")
                        .retrieve()
                        .body(AiHealthDto.class);
                available = health != null && "ok".equalsIgnoreCase(health.status())
                        && !Boolean.FALSE.equals(health.loaded());
                if (health != null && health.model() != null && !health.model().isBlank()) {
                    model = health.model();
                }
                if (health != null && health.engine() != null && !health.engine().isBlank()) {
                    engine = health.engine();
                }
                lastAvailable = available;
            } catch (Exception ex) {
                lastAvailable = false;
                log.debug("AI service health check failed: {}", ex.getMessage());
            }
        }
        return new AiStatusDto(
                properties.isEnabled(),
                available,
                model,
                engine,
                available ? "AI + Rules (60% semantic / 40% rule-based)" : "Rule-based fallback",
                null
        );
    }
}
