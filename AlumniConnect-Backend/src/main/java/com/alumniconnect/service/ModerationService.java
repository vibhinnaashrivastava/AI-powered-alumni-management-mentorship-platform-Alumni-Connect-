package com.alumniconnect.service;

import com.alumniconnect.dto.EventDto;
import com.alumniconnect.dto.JobPostingDto;
import com.alumniconnect.dto.ModerationActionRequest;
import com.alumniconnect.dto.ModerationQueueDto;
import com.alumniconnect.entity.Event;
import com.alumniconnect.entity.JobPosting;
import com.alumniconnect.entity.ModerationStatus;
import com.alumniconnect.entity.User;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.EventRegistrationRepository;
import com.alumniconnect.repository.EventRepository;
import com.alumniconnect.repository.JobApplicationRepository;
import com.alumniconnect.repository.JobPostingRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Admin moderation queue for alumni-submitted jobs, events and success stories. */
@Service
public class ModerationService {

    private final JobPostingRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final EventRepository eventRepository;
    private final EventRegistrationRepository eventRegistrationRepository;
    private final SuccessStoryService storyService;
    private final AuditService auditService;
    private final EmailService emailService;

    public ModerationService(JobPostingRepository jobRepository,
                             JobApplicationRepository jobApplicationRepository,
                             EventRepository eventRepository,
                             EventRegistrationRepository eventRegistrationRepository,
                             SuccessStoryService storyService,
                             AuditService auditService,
                             EmailService emailService) {
        this.jobRepository = jobRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.eventRepository = eventRepository;
        this.eventRegistrationRepository = eventRegistrationRepository;
        this.storyService = storyService;
        this.auditService = auditService;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public ModerationQueueDto pendingQueue() {
        List<JobPostingDto> jobs = jobRepository
                .findByModerationStatusOrderByCreatedAtDesc(ModerationStatus.PENDING)
                .stream().map(job -> JobPostingDto.from(job,
                        jobApplicationRepository.countByJobId(job.getId()), false))
                .toList();
        List<EventDto> events = eventRepository
                .findByModerationStatusOrderByStartAtDescCreatedAtDesc(ModerationStatus.PENDING)
                .stream().map(event -> EventDto.from(event,
                        eventRegistrationRepository.countByEventId(event.getId()), false))
                .toList();
        return new ModerationQueueDto(jobs, events, storyService.pendingStories());
    }

    @Transactional
    public JobPostingDto reviewJob(Long jobId, ModerationActionRequest request, User admin) {
        validateStatus(request);
        JobPosting job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job posting not found."));
        job.setModerationStatus(request.status());
        job.setModerationReason(request.reason());
        job.setActive(request.status() != ModerationStatus.REJECTED);
        JobPosting saved = jobRepository.save(job);
        auditService.record(admin.getId(), admin.getEmail(), "JOB_MODERATED",
                "JOB_POSTING", jobId, request.status().name());
        notifyAuthor(job.getPostedBy(), "Job posting '" + job.getTitle() + "'", request.status(), request.reason());
        return JobPostingDto.from(saved,
                jobApplicationRepository.countByJobId(jobId), false);
    }

    @Transactional
    public EventDto reviewEvent(Long eventId, ModerationActionRequest request, User admin) {
        validateStatus(request);
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found."));
        event.setModerationStatus(request.status());
        event.setModerationReason(request.reason());
        event.setActive(request.status() != ModerationStatus.REJECTED);
        Event saved = eventRepository.save(event);
        auditService.record(admin.getId(), admin.getEmail(), "EVENT_MODERATED",
                "EVENT", eventId, request.status().name());
        notifyAuthor(event.getCreatedBy(), "Event '" + event.getTitle() + "'", request.status(), request.reason());
        return EventDto.from(saved,
                eventRegistrationRepository.countByEventId(eventId), false);
    }

    private void validateStatus(ModerationActionRequest request) {
        if (request.status() != ModerationStatus.APPROVED
                && request.status() != ModerationStatus.REJECTED) {
            throw new BadRequestException("Status must be APPROVED or REJECTED.");
        }
    }

    private void notifyAuthor(User author, String subjectPrefix,
                              ModerationStatus status, String reason) {
        if (author == null || emailService == null) return;
        String reasonLine = reason != null && !reason.isBlank()
                ? "\nReason: " + reason + "\n" : "\n";
        emailService.send(author.getEmail(), "AlumniConnect Moderation Update",
                "Hello " + author.getFullName() + ",\n\n" + subjectPrefix + " was "
                        + status.name().toLowerCase() + "." + reasonLine
                        + "\nRegards,\nAlumniConnect Team");
    }
}
