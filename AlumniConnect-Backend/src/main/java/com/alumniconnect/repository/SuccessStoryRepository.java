package com.alumniconnect.repository;

import com.alumniconnect.entity.ModerationStatus;
import com.alumniconnect.entity.SuccessStory;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SuccessStoryRepository extends JpaRepository<SuccessStory, Long> {
    List<SuccessStory> findByModerationStatusOrderByCreatedAtDesc(ModerationStatus status);
    List<SuccessStory> findByAlumniUserIdOrderByCreatedAtDesc(Long alumniUserId);
}
