package com.alumniconnect.repository;

import com.alumniconnect.entity.JobApplication;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    boolean existsByJobIdAndApplicantId(Long jobId, Long applicantId);
    long countByJobId(Long jobId);

    @EntityGraph(attributePaths = {"job", "applicant"})
    List<JobApplication> findByApplicantIdOrderByCreatedAtDesc(Long applicantId);
}
