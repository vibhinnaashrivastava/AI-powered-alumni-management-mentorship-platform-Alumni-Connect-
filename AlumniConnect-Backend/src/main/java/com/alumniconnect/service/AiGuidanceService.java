package com.alumniconnect.service;

import com.alumniconnect.config.AiServiceProperties;
import com.alumniconnect.dto.AiGuidanceRequestDto;
import com.alumniconnect.dto.AiGuidanceResponseDto;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

/**
 * Client for career guidance on the local FastAPI service.
 * Never throws: if the AI service is offline, returns a clear offline response
 * so the UI can still guide the student toward verified alumni mentors.
 */
@Service
public class AiGuidanceService {

    private static final Logger log = LoggerFactory.getLogger(AiGuidanceService.class);
    private static final String DEFAULT_MODEL = "all-MiniLM-L6-v2";
    private static final String DEFAULT_ENGINE = "fastembed-onnx";
    private static final String DISCLAIMER =
            "AI Career Guide is supplementary and never replaces a human alumni mentor or faculty member.";
    private static final List<String> LOCAL_TOPICS = List.of(
            "How should I prepare for SDE interviews?",
            "Give me resume and LinkedIn tips",
            "How do I request mentorship from an alumni?",
            "Data science roadmap for a CSE student",
            "How to build a strong project portfolio for internships?",
            "Cloud and DevOps roadmap",
            "Civil engineering career preparation",
            "Campus placement preparation checklist"
    );

    private final AiServiceProperties properties;
    private final RestClient restClient;

    public AiGuidanceService(AiServiceProperties properties) {
        this.properties = properties;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(properties.getConnectTimeoutMs());
        factory.setReadTimeout(properties.getReadTimeoutMs());
        this.restClient = RestClient.builder()
                .baseUrl(properties.getBaseUrl())
                .requestFactory(factory)
                .build();
    }

    public AiGuidanceResponseDto ask(String question, Integer topK) {
        if (!properties.isEnabled()) {
            return offlineResponse("AI guidance is disabled by configuration (AI_SERVICE_ENABLED=false). "
                    + "Please use Find Mentors to ask a verified alumni mentor.");
        }
        try {
            AiGuidanceResponseDto response = restClient.post()
                    .uri("/guidance/ask")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(new AiGuidanceRequestDto(question, topK))
                    .retrieve()
                    .body(AiGuidanceResponseDto.class);
            return response != null ? response : offlineResponse(
                    "AI guidance returned an empty response. Please try again or ask a verified alumni mentor.");
        } catch (Exception ex) {
            log.warn("AI guidance service unavailable at {}; returning offline guidance: {}",
                    properties.getBaseUrl(), ex.getMessage());
            return offlineResponse(
                    "AI Career Guide is temporarily offline. Your questions are safe - please try again shortly, "
                    + "or use Find Mentors to connect with a verified alumni mentor right now.");
        }
    }

    public List<String> topics() {
        if (!properties.isEnabled()) {
            return LOCAL_TOPICS;
        }
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> body = restClient.get()
                    .uri("/guidance/topics")
                    .retrieve()
                    .body(Map.class);
            if (body != null && body.get("topics") instanceof List<?> list) {
                return list.stream().filter(String.class::isInstance).map(String.class::cast).toList();
            }
        } catch (Exception ex) {
            log.debug("AI topics endpoint unavailable: {}", ex.getMessage());
        }
        return LOCAL_TOPICS;
    }

    private AiGuidanceResponseDto offlineResponse(String message) {
        return new AiGuidanceResponseDto(
                message,
                List.of(),
                "offline",
                0,
                DEFAULT_MODEL,
                DEFAULT_ENGINE,
                384,
                DISCLAIMER,
                LOCAL_TOPICS
        );
    }
}
