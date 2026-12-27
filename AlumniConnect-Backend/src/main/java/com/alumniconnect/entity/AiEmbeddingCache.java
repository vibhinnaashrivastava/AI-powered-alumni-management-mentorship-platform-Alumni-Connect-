package com.alumniconnect.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * MySQL-backed embedding cache for semantic mentor matching.
 * Key = SHA-256(model + profile text), so stale vectors are recomputed automatically
 * whenever a student/alumni profile changes or an alumni is verified.
 */
@Entity
@Table(name = "ai_embedding_cache")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiEmbeddingCache {

    @Id
    @Column(name = "text_hash", length = 64, nullable = false)
    private String textHash;

    @Column(name = "model", length = 160, nullable = false)
    private String model;

    @Column(name = "embedded_text", length = 2000)
    private String embeddedText;

    @Lob
    @Column(name = "vector_json", columnDefinition = "LONGTEXT", nullable = false)
    private String vectorJson;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
