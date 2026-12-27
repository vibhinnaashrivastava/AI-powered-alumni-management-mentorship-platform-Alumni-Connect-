package com.alumniconnect.service;

import com.alumniconnect.dto.AiMatchRequestDto;
import com.alumniconnect.dto.AiMatchResponseDto;
import com.alumniconnect.dto.MentorRecommendationDto;
import com.alumniconnect.dto.MentorshipRequestActionRequest;
import com.alumniconnect.dto.MentorshipRequestCreateRequest;
import com.alumniconnect.dto.MentorshipRequestDto;
import com.alumniconnect.entity.AlumniProfile;
import com.alumniconnect.entity.MentorshipRequest;
import com.alumniconnect.entity.MentorshipRequestStatus;
import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.StudentProfile;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.AlumniProfileRepository;
import com.alumniconnect.repository.MentorshipRequestRepository;
import com.alumniconnect.repository.StudentProfileRepository;
import com.alumniconnect.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MentorshipService {

    private final MentorshipRequestRepository mentorshipRequestRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final AlumniProfileRepository alumniProfileRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AiMatchingService aiMatchingService;
    private final AiEmbeddingCacheService aiEmbeddingCacheService;
    private final EmailService emailService;

    @Autowired
    public MentorshipService(
            MentorshipRequestRepository mentorshipRequestRepository,
            StudentProfileRepository studentProfileRepository,
            AlumniProfileRepository alumniProfileRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            AiMatchingService aiMatchingService,
            AiEmbeddingCacheService aiEmbeddingCacheService,
            EmailService emailService) {
        this.mentorshipRequestRepository = mentorshipRequestRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.alumniProfileRepository = alumniProfileRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.aiMatchingService = aiMatchingService;
        this.aiEmbeddingCacheService = aiEmbeddingCacheService;
        this.emailService = emailService;
    }

    public MentorshipService(
            MentorshipRequestRepository mentorshipRequestRepository,
            StudentProfileRepository studentProfileRepository,
            AlumniProfileRepository alumniProfileRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            AiMatchingService aiMatchingService,
            AiEmbeddingCacheService aiEmbeddingCacheService) {
        this(mentorshipRequestRepository, studentProfileRepository, alumniProfileRepository,
                userRepository, notificationService, aiMatchingService, aiEmbeddingCacheService, null);
    }

    // Read-write transaction: mentor reads also persist/refresh MySQL embedding cache rows.
    @Transactional
    public List<MentorRecommendationDto> recommendMentors(Long studentUserId) {
        User student = userRepository.findById(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found."));
        StudentProfile studentProfile = studentProfileRepository.findByUserId(studentUserId).orElse(null);

        String goal = studentProfile != null ? safeLower(studentProfile.getCareerGoal()) : "";
        String preferredIndustry = studentProfile != null ? safeLower(studentProfile.getPreferredIndustry()) : "";
        String interests = studentProfile != null ? safeLower(studentProfile.getInterests()) : "";
        Set<String> studentSkills = toLowerSet(studentProfile != null ? studentProfile.getSkills() : List.of());
        String studentDept = safeLower(student.getDepartmentCode());

        List<AlumniProfile> candidates = alumniProfileRepository.findAll().stream()
                .filter(p -> p.getUser().getVerificationStatus() == VerificationStatus.VERIFIED)
                .filter(AlumniProfile::isAvailableForMentorship)
                .toList();

        // Ask the local FastAPI service for semantic similarity scores.
        // If AI is offline, aiMatches is empty and the rule-based score is used unchanged.
        List<String> studentSkillsList = studentProfile != null && studentProfile.getSkills() != null
                ? studentProfile.getSkills() : List.of();
        String studentText = String.join(" ",
                goal, preferredIndustry, interests,
                String.join(" ", studentSkillsList), studentDept).trim();

        List<String> textsToEmbed = new ArrayList<>();
        textsToEmbed.add(studentText);
        List<AiMatchRequestDto.Candidate> aiCandidates = new ArrayList<>();
        for (AlumniProfile alumni : candidates) {
            List<String> skills = alumni.getSkills() == null ? List.of() : alumni.getSkills();
            String alumniText = String.join(" ",
                    safe(alumni.getCurrentJobTitle()), safe(alumni.getCompany()),
                    safe(alumni.getIndustry()), safe(alumni.getMentorshipAreas()),
                    safe(alumni.getLocation()), String.join(" ", skills),
                    safeLower(alumni.getUser().getDepartmentCode())).trim();
            textsToEmbed.add(alumniText);
            aiCandidates.add(new AiMatchRequestDto.Candidate(
                    alumni.getId(), alumniText, skills, safeLower(alumni.getUser().getDepartmentCode()), null));
        }
        // MySQL embedding cache: misses are computed by FastAPI /embed and persisted in ai_embedding_cache.
        Map<String, List<Float>> vectors = aiEmbeddingCacheService.getOrCompute(textsToEmbed);
        List<AiMatchRequestDto.Candidate> cachedCandidates = aiCandidates.stream()
                .map(c -> new AiMatchRequestDto.Candidate(
                        c.alumniId(), c.text(), c.skills(), c.department(), vectors.get(c.text())))
                .toList();
        Map<Long, AiMatchResponseDto.Match> aiMatches = aiMatchingService.match(
                new AiMatchRequestDto(
                        new AiMatchRequestDto.Student(goal, preferredIndustry, interests,
                                studentSkillsList, studentDept, vectors.get(studentText)),
                        cachedCandidates));

        List<MentorRecommendationDto> result = new ArrayList<>();
        for (AlumniProfile alumni : candidates) {
            int score = 0;
            List<String> reasons = new ArrayList<>();

            Set<String> alumniSkills = toLowerSet(alumni.getSkills());
            Set<String> overlap = new HashSet<>(studentSkills);
            overlap.retainAll(alumniSkills);
            if (!overlap.isEmpty()) {
                score += Math.min(40, overlap.size() * 10);
                reasons.add("Skill match: " + String.join(", ", overlap.stream().limit(4).toList()));
            }

            String alumniIndustry = safeLower(alumni.getIndustry());
            String alumniTitle = safeLower(alumni.getCurrentJobTitle());
            String mentorshipAreas = safeLower(alumni.getMentorshipAreas());

            if (hasText(goal) && (containsAny(mentorshipAreas, goal) || containsAny(alumniTitle, goal) || containsAny(alumniIndustry, goal))) {
                score += 25;
                reasons.add("Matches your career goal");
            }
            if (hasText(preferredIndustry) && (containsAny(alumniIndustry, preferredIndustry) || containsAny(mentorshipAreas, preferredIndustry))) {
                score += 15;
                reasons.add("Matches preferred industry");
            }
            if (hasText(interests) && (containsAny(mentorshipAreas, interests) || containsAny(alumniTitle, interests))) {
                score += 10;
                reasons.add("Matches your interests");
            }
            if (hasText(studentDept) && studentDept.equals(safeLower(alumni.getUser().getDepartmentCode()))) {
                score += 10;
                reasons.add("Same department");
            }
            if (hasText(alumni.getCurrentJobTitle()) && hasText(alumni.getCompany())) {
                score += 5;
                reasons.add("Active industry professional");
            }
            if (alumni.isAvailableForMentorship()) {
                score += 5;
            }

            if (reasons.isEmpty()) {
                reasons.add("Verified alumni mentor");
            }

            // Rule score is out of ~110; normalize to 0..100 for a comparable hybrid score.
            int ruleNormalized = Math.min(100, (int) Math.round(score * 100.0 / 110.0));
            Integer aiScore = null;
            String aiReason = null;
            String matchEngine = "Rule-based";
            int finalScore = ruleNormalized;

            AiMatchResponseDto.Match aiMatch = aiMatches.get(alumni.getId());
            if (aiMatch != null) {
                aiScore = Math.max(0, Math.min(100, aiMatch.semanticScore()));
                finalScore = (int) Math.round(0.6 * aiScore + 0.4 * ruleNormalized);
                matchEngine = "AI + Rules";
                aiReason = aiMatch.aiReason();
                reasons.add(0, aiReason);
            }

            result.add(new MentorRecommendationDto(
                    alumni.getId(),
                    alumni.getUser().getId(),
                    alumni.getUser().getFullName(),
                    alumni.getUser().getDepartmentCode(),
                    alumni.getUser().getGraduationYear(),
                    alumni.getCurrentJobTitle(),
                    alumni.getCompany(),
                    alumni.getIndustry(),
                    alumni.getLocation(),
                    alumni.getSkills() == null ? List.of() : alumni.getSkills(),
                    alumni.getMentorshipAreas(),
                    alumni.isAvailableForMentorship(),
                    finalScore,
                    reasons,
                    aiScore,
                    matchEngine,
                    aiReason
            ));
        }

        result.sort(Comparator.comparingInt(MentorRecommendationDto::matchScore).reversed()
                .thenComparing(MentorRecommendationDto::fullName, Comparator.nullsLast(String::compareToIgnoreCase)));
        return result.stream().limit(12).toList();
    }

    @Transactional
    public MentorshipRequestDto createRequest(Long studentUserId, MentorshipRequestCreateRequest request) {
        User student = userRepository.findById(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found."));
        if (student.getRole() != Role.STUDENT) {
            throw new BadRequestException("Only students can send mentorship requests.");
        }

        AlumniProfile alumniProfile = alumniProfileRepository.findById(request.alumniId())
                .orElseThrow(() -> new ResourceNotFoundException("Alumni profile not found."));
        User alumni = alumniProfile.getUser();
        if (alumni.getVerificationStatus() != VerificationStatus.VERIFIED) {
            throw new BadRequestException("This alumni profile is not verified yet.");
        }
        if (!alumniProfile.isAvailableForMentorship()) {
            throw new BadRequestException("This alumni is not currently available for mentorship.");
        }

        boolean exists = mentorshipRequestRepository.existsByStudentIdAndAlumniIdAndStatusIn(
                student.getId(), alumni.getId(),
                List.of(MentorshipRequestStatus.PENDING, MentorshipRequestStatus.ACCEPTED));
        if (exists) {
            throw new BadRequestException("You already have an active mentorship request with this alumni.");
        }

        StudentProfile studentProfile = studentProfileRepository.findByUserId(studentUserId).orElse(null);
        String goalSnapshot = studentProfile != null ? trimToNull(studentProfile.getCareerGoal()) : null;

        MentorshipRequest entity = MentorshipRequest.builder()
                .student(student)
                .alumni(alumni)
                .careerGoalSnapshot(goalSnapshot)
                .message(trimToNull(request.message()))
                .status(MentorshipRequestStatus.PENDING)
                .build();
        entity = mentorshipRequestRepository.save(entity);

        notificationService.notify(alumni, "MENTORSHIP_REQUEST",
                "New mentorship request",
                student.getFullName() + " requested mentorship" + (goalSnapshot != null ? " for " + goalSnapshot + "." : "."),
                entity.getId());
        if (emailService != null) {
            emailService.send(alumni.getEmail(), "New mentorship request",
                    "Hello " + alumni.getFullName() + ",\n\n"
                            + student.getFullName() + " requested mentorship"
                            + (goalSnapshot != null ? " for " + goalSnapshot : "") + ".\n\n"
                            + "Sign in to AlumniConnect to respond.\n\nRegards,\nAlumniConnect Team");
        }

        return toDto(entity, alumniProfile);
    }

    @Transactional(readOnly = true)
    public List<MentorshipRequestDto> myRequests(Long studentUserId) {
        return mentorshipRequestRepository.findByStudentIdOrderByCreatedAtDesc(studentUserId)
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<MentorshipRequestDto> inbox(Long alumniUserId) {
        return mentorshipRequestRepository.findByAlumniIdOrderByCreatedAtDesc(alumniUserId)
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public MentorshipRequestDto respond(Long alumniUserId, Long requestId, MentorshipRequestActionRequest action) {
        MentorshipRequest entity = mentorshipRequestRepository.findByIdAndAlumniId(requestId, alumniUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Mentorship request not found."));
        MentorshipRequestStatus next = action.status();
        if (next != MentorshipRequestStatus.ACCEPTED && next != MentorshipRequestStatus.REJECTED
                && next != MentorshipRequestStatus.COMPLETED) {
            throw new BadRequestException("Invalid status.");
        }
        if (entity.getStatus() == MentorshipRequestStatus.REJECTED || entity.getStatus() == MentorshipRequestStatus.COMPLETED) {
            throw new BadRequestException("This request is already closed.");
        }
        if (next == MentorshipRequestStatus.COMPLETED && entity.getStatus() != MentorshipRequestStatus.ACCEPTED) {
            throw new BadRequestException("Only an accepted request can be completed.");
        }

        entity.setStatus(next);
        entity.setResponseNote(trimToNull(action.responseNote()));
        entity.setRespondedAt(LocalDateTime.now());
        entity = mentorshipRequestRepository.save(entity);

        String title = switch (next) {
            case ACCEPTED -> "Mentorship request accepted";
            case REJECTED -> "Mentorship request update";
            case COMPLETED -> "Mentorship marked completed";
            default -> "Mentorship update";
        };
        String msg = entity.getAlumni().getFullName() + " " + switch (next) {
            case ACCEPTED -> "accepted your mentorship request.";
            case REJECTED -> "declined your mentorship request.";
            case COMPLETED -> "marked your mentorship as completed.";
            default -> "updated your mentorship request.";
        };
        notificationService.notify(entity.getStudent(), "MENTORSHIP_STATUS", title, msg, entity.getId());
        if (emailService != null) {
            emailService.send(entity.getStudent().getEmail(), title,
                    "Hello " + entity.getStudent().getFullName() + ",\n\n" + msg
                            + "\n\nRegards,\nAlumniConnect Team");
        }

        return toDto(entity);
    }

    private MentorshipRequestDto toDto(MentorshipRequest request) {
        AlumniProfile profile = alumniProfileRepository.findByUserId(request.getAlumni().getId()).orElse(null);
        return toDto(request, profile);
    }

    private MentorshipRequestDto toDto(MentorshipRequest request, AlumniProfile alumniProfile) {
        var student = request.getStudent();
        var alumni = request.getAlumni();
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
                alumniProfile != null ? alumniProfile.getCurrentJobTitle() : null,
                alumniProfile != null ? alumniProfile.getCompany() : null,
                request.getCareerGoalSnapshot(),
                request.getMessage(),
                request.getStatus(),
                request.getResponseNote(),
                request.getCreatedAt(),
                request.getRespondedAt()
        );
    }

    private boolean containsAny(String haystack, String needlePhrase) {
        if (!hasText(haystack) || !hasText(needlePhrase)) return false;
        String h = haystack.toLowerCase(Locale.ROOT);
        for (String token : needlePhrase.toLowerCase(Locale.ROOT).split("[^a-z0-9+.#]+")) {
            if (token.length() >= 3 && h.contains(token)) return true;
        }
        return false;
    }

    private Set<String> toLowerSet(List<String> values) {
        Set<String> out = new HashSet<>();
        if (values == null) return out;
        for (String v : values) {
            if (v != null && !v.trim().isEmpty()) out.add(v.trim().toLowerCase(Locale.ROOT));
        }
        return out;
    }

    private String safe(String v) { return v == null ? "" : v.trim(); }
    private String safeLower(String v) { return safe(v).toLowerCase(Locale.ROOT); }
    private boolean hasText(String v) { return v != null && !v.trim().isEmpty(); }
    private String trimToNull(String v) {
        if (v == null) return null;
        String t = v.trim();
        return t.isEmpty() ? null : t;
    }
}
