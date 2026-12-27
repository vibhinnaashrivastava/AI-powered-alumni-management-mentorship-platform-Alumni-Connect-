package com.alumniconnect.service;

import com.alumniconnect.dto.AiEmbedResponseDto;
import com.alumniconnect.entity.AiEmbeddingCache;
import com.alumniconnect.repository.AiEmbeddingCacheRepository;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * MySQL embedding cache for mentor matching and career guidance.
 * Caches 384-dim MiniLM vectors keyed by SHA-256(model + text). On cache miss, asks FastAPI
 * POST /embed once and persists the vectors in MySQL. Profile edits / verification changes call
 * invalidateAll() so stale vectors are never used.
 */
@Service
public class AiEmbeddingCacheService {

    private static final Logger log = LoggerFactory.getLogger(AiEmbeddingCacheService.class);
    private static final String CACHE_MODEL = "sentence-transformers/all-MiniLM-L6-v2";
    private static final TypeReference<List<Float>> VECTOR_TYPE = new TypeReference<>() {};

    private final AiEmbeddingCacheRepository repository;
    private final AiMatchingService aiMatchingService;
    private final ObjectMapper objectMapper;

    public AiEmbeddingCacheService(
            AiEmbeddingCacheRepository repository,
            AiMatchingService aiMatchingService,
            ObjectMapper objectMapper) {
        this.repository = repository;
        this.aiMatchingService = aiMatchingService;
        this.objectMapper = objectMapper;
    }

    /** Returns cached/computed vectors keyed by the exact requested text. */
    @Transactional
    public Map<String, List<Float>> getOrCompute(List<String> texts) {
        if (texts == null || texts.isEmpty()) {
            return Map.of();
        }
        Map<String, String> hashToText = new LinkedHashMap<>();
        for (String text : texts) {
            String clean = text == null ? "" : text.trim();
            hashToText.putIfAbsent(hash(clean), clean);
        }

        Map<String, AiEmbeddingCache> cached = new HashMap<>();
        try {
            repository.findAllById(hashToText.keySet())
                    .forEach(row -> cached.put(row.getTextHash(), row));
        } catch (Exception ex) {
            log.warn("MySQL embedding cache read failed: {}", ex.getMessage());
        }

        List<String> missingHashes = new ArrayList<>();
        List<String> missingTexts = new ArrayList<>();
        for (Map.Entry<String, String> entry : hashToText.entrySet()) {
            AiEmbeddingCache row = cached.get(entry.getKey());
            if (row == null || !CACHE_MODEL.equals(row.getModel()) || !hasValidVector(row)) {
                missingHashes.add(entry.getKey());
                missingTexts.add(entry.getValue());
            }
        }

        if (!missingTexts.isEmpty()) {
            AiEmbedResponseDto computed = aiMatchingService.embed(missingTexts);
            if (computed != null && computed.vectors() != null
                    && computed.vectors().size() == missingTexts.size()) {
                String model = computed.model() != null ? computed.model() : CACHE_MODEL;
                List<AiEmbeddingCache> newRows = new ArrayList<>();
                for (int i = 0; i < missingTexts.size(); i++) {
                    List<Float> vector = computed.vectors().get(i);
                    if (vector == null || vector.isEmpty()) {
                        continue;
                    }
                    try {
                        newRows.add(AiEmbeddingCache.builder()
                                .textHash(missingHashes.get(i))
                                .model(model)
                                .embeddedText(missingTexts.get(i))
                                .vectorJson(objectMapper.writeValueAsString(vector))
                                .updatedAt(LocalDateTime.now())
                                .build());
                    } catch (Exception ex) {
                        log.warn("Serializing embedding failed: {}", ex.getMessage());
                    }
                }
                if (!newRows.isEmpty()) {
                    try {
                        repository.saveAll(newRows);
                        log.info("MySQL embedding cache: stored {} new vectors (total {})",
                                newRows.size(), repository.count());
                    } catch (Exception ex) {
                        log.warn("MySQL embedding cache write failed: {}", ex.getMessage());
                    }
                }
            }
        }

        Map<String, List<Float>> result = new HashMap<>();
        for (Map.Entry<String, String> entry : hashToText.entrySet()) {
            AiEmbeddingCache row = cached.get(entry.getKey());
            if (row == null) {
                cached.put(entry.getKey(), repository.findById(entry.getKey()).orElse(null));
                row = cached.get(entry.getKey());
            }
            if (row == null || !hasValidVector(row)) {
                continue;
            }
            try {
                result.put(entry.getValue(), objectMapper.readValue(row.getVectorJson(), VECTOR_TYPE));
            } catch (Exception ex) {
                log.warn("Deserializing cached vector failed: {}", ex.getMessage());
            }
        }
        return result;
    }

    public List<Float> getVector(String text) {
        Map<String, List<Float>> vectors = getOrCompute(List.of(text == null ? "" : text.trim()));
        return vectors.get(text == null ? "" : text.trim());
    }

    /** Call after alumni verification, alumni/student profile edit or model change. */
    @Transactional
    public long invalidateAll() {
        long removed = repository.count();
        try {
            repository.deleteAll();
            log.info("MySQL embedding cache invalidated ({} vectors cleared)", removed);
        } catch (Exception ex) {
            log.warn("MySQL embedding cache invalidation failed: {}", ex.getMessage());
        }
        return removed;
    }

    public long count() {
        try {
            return repository.count();
        } catch (Exception ex) {
            return 0;
        }
    }

    private boolean hasValidVector(AiEmbeddingCache row) {
        return row.getVectorJson() != null && row.getVectorJson().startsWith("[");
    }

    private String hash(String text) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(
                    digest.digest((CACHE_MODEL + "\n" + text).getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
