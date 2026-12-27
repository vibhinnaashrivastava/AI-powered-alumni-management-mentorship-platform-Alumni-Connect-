package com.alumniconnect.repository;

import com.alumniconnect.entity.MentorshipMessage;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MentorshipMessageRepository extends JpaRepository<MentorshipMessage, Long> {
    @EntityGraph(attributePaths = {"sender", "request"})
    List<MentorshipMessage> findByRequestIdOrderByCreatedAtAsc(Long requestId);
}
