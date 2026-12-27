package com.alumniconnect.repository;

import com.alumniconnect.entity.JobPosting;
import com.alumniconnect.entity.ModerationStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobPostingRepository extends JpaRepository<JobPosting, Long> {
    List<JobPosting> findByActiveTrueOrderByCreatedAtDesc();
    List<JobPosting> findByModerationStatusOrderByCreatedAtDesc(ModerationStatus status);
}
