package com.alumniconnect.service;

import com.alumniconnect.dto.MentorshipMessageCreateRequest;
import com.alumniconnect.dto.MentorshipMessageDto;
import com.alumniconnect.dto.MentorshipRequestDto;
import com.alumniconnect.entity.MentorshipMessage;
import com.alumniconnect.entity.MentorshipRequest;
import com.alumniconnect.entity.MentorshipRequestStatus;
import com.alumniconnect.entity.User;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ForbiddenException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.AlumniProfileRepository;
import com.alumniconnect.repository.MentorshipMessageRepository;
import com.alumniconnect.repository.MentorshipRequestRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MentorshipMessageService {

    private final MentorshipRequestRepository mentorshipRequestRepository;
    private final MentorshipMessageRepository mentorshipMessageRepository;
    private final AlumniProfileRepository alumniProfileRepository;
    private final NotificationService notificationService;

    public MentorshipMessageService(
            MentorshipRequestRepository mentorshipRequestRepository,
            MentorshipMessageRepository mentorshipMessageRepository,
            AlumniProfileRepository alumniProfileRepository,
            NotificationService notificationService) {
        this.mentorshipRequestRepository = mentorshipRequestRepository;
        this.mentorshipMessageRepository = mentorshipMessageRepository;
        this.alumniProfileRepository = alumniProfileRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public MentorshipRequestDto getRequestForParticipant(Long requestId, Long userId) {
        MentorshipRequest req = getParticipantRequest(requestId, userId);
        return toDto(req);
    }

    @Transactional(readOnly = true)
    public List<MentorshipMessageDto> getMessages(Long requestId, Long userId) {
        getParticipantRequest(requestId, userId);
        return mentorshipMessageRepository.findByRequestIdOrderByCreatedAtAsc(requestId)
                .stream().map(MentorshipMessageDto::from).toList();
    }

    @Transactional
    public MentorshipMessageDto sendMessage(Long requestId, Long senderUserId, MentorshipMessageCreateRequest payload) {
        MentorshipRequest req = getParticipantRequest(requestId, senderUserId);
        if (req.getStatus() != MentorshipRequestStatus.ACCEPTED) {
            throw new BadRequestException("Messages are allowed only for ACCEPTED mentorship requests.");
        }
        User sender = senderUserId.equals(req.getStudent().getId()) ? req.getStudent() : req.getAlumni();
        User receiver = senderUserId.equals(req.getStudent().getId()) ? req.getAlumni() : req.getStudent();

        MentorshipMessage saved = mentorshipMessageRepository.save(MentorshipMessage.builder()
                .request(req)
                .sender(sender)
                .message(payload.message().trim())
                .build());

        notificationService.notify(receiver, "MENTORSHIP_MESSAGE",
                "New mentorship message",
                sender.getFullName() + " sent you a message.",
                req.getId());

        return MentorshipMessageDto.from(saved);
    }

    private MentorshipRequest getParticipantRequest(Long requestId, Long userId) {
        MentorshipRequest req = mentorshipRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Mentorship request not found."));
        boolean participant = userId.equals(req.getStudent().getId()) || userId.equals(req.getAlumni().getId());
        if (!participant) {
            throw new ForbiddenException("You do not have access to this mentorship request.");
        }
        return req;
    }

    private MentorshipRequestDto toDto(MentorshipRequest request) {
        var student = request.getStudent();
        var alumni = request.getAlumni();
        var profile = alumniProfileRepository.findByUserId(alumni.getId()).orElse(null);
        return new MentorshipRequestDto(
                request.getId(),
                student.getId(),
                student.getFullName(),
                student.getEmail(),
                student.getDepartmentCode(),
                alumni.getId(),
                alumni.getFullName(),
                alumni.getEmail(),
                alumni.getDepartmentCode(),
                profile != null ? profile.getCurrentJobTitle() : null,
                profile != null ? profile.getCompany() : null,
                request.getCareerGoalSnapshot(),
                request.getMessage(),
                request.getStatus(),
                request.getResponseNote(),
                request.getCreatedAt(),
                request.getRespondedAt()
        );
    }
}
