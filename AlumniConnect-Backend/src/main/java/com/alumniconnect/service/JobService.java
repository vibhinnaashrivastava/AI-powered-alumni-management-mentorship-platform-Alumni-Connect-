package com.alumniconnect.service;

import com.alumniconnect.dto.JobApplicationDto;
import com.alumniconnect.dto.JobApplicationRequest;
import com.alumniconnect.dto.JobPostingCreateRequest;
import com.alumniconnect.dto.JobPostingDto;
import com.alumniconnect.entity.JobApplication;
import com.alumniconnect.entity.JobPosting;
import com.alumniconnect.entity.ModerationStatus;
import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.User;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.JobApplicationRepository;
import com.alumniconnect.repository.JobPostingRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class JobService {

    private final JobPostingRepository jobPostingRepository;
    private final JobApplicationRepository jobApplicationRepository;

    public JobService(JobPostingRepository jobPostingRepository, JobApplicationRepository jobApplicationRepository) {
        this.jobPostingRepository = jobPostingRepository;
        this.jobApplicationRepository = jobApplicationRepository;
    }

    @Transactional(readOnly = true)
    public List<JobPostingDto> listJobs(Long currentUserId) {
        return jobPostingRepository.findByActiveTrueOrderByCreatedAtDesc().stream()
                .filter(job -> job.getModerationStatus() == null
                        || job.getModerationStatus() == ModerationStatus.APPROVED)
                .map(job -> JobPostingDto.from(
                        job,
                        jobApplicationRepository.countByJobId(job.getId()),
                        currentUserId != null && jobApplicationRepository.existsByJobIdAndApplicantId(job.getId(), currentUserId)))
                .toList();
    }

    @Transactional
    public JobPostingDto create(JobPostingCreateRequest req, User creator) {
        if (creator.getRole() != Role.ADMIN && creator.getRole() != Role.ALUMNI) {
            throw new BadRequestException("Only alumni or admin can post jobs.");
        }
        JobPosting job = JobPosting.builder()
                .title(req.title().trim())
                .company(req.company().trim())
                .location(trimToNull(req.location()))
                .type(req.type())
                .description(trimToNull(req.description()))
                .skills(trimToNull(req.skills()))
                .applyUrl(trimToNull(req.applyUrl()))
                .contactEmail(trimToNull(req.contactEmail()))
                .postedBy(creator)
                .active(true)
                .moderationStatus(creator.getRole() == Role.ADMIN
                        ? ModerationStatus.APPROVED : ModerationStatus.PENDING)
                .build();
        JobPosting saved = jobPostingRepository.save(job);
        return JobPostingDto.from(saved, 0, false);
    }

    @Transactional
    public JobPostingDto apply(Long jobId, User applicant, JobApplicationRequest req) {
        if (applicant.getRole() != Role.STUDENT) {
            throw new BadRequestException("Only students can apply for jobs.");
        }
        JobPosting job = jobPostingRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found."));
        if (!job.isActive() || (job.getModerationStatus() != null
                && job.getModerationStatus() != ModerationStatus.APPROVED)) {
            throw new BadRequestException("This job posting is not active.");
        }
        if (!jobApplicationRepository.existsByJobIdAndApplicantId(jobId, applicant.getId())) {
            jobApplicationRepository.save(JobApplication.builder()
                    .job(job)
                    .applicant(applicant)
                    .note(req != null ? trimToNull(req.note()) : null)
                    .build());
        }
        return JobPostingDto.from(job, jobApplicationRepository.countByJobId(jobId), true);
    }

    @Transactional(readOnly = true)
    public List<JobApplicationDto> myApplications(Long userId) {
        return jobApplicationRepository.findByApplicantIdOrderByCreatedAtDesc(userId)
                .stream().map(JobApplicationDto::from).toList();
    }

    private String trimToNull(String v) {
        if (v == null) return null;
        String t = v.trim();
        return t.isEmpty() ? null : t;
    }
}
