package com.alumniconnect.service;

import com.alumniconnect.dto.StudentProfileUpdateRequest;
import com.alumniconnect.entity.StudentProfile;
import com.alumniconnect.entity.User;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.StudentProfileRepository;
import com.alumniconnect.repository.UserRepository;
import java.util.ArrayList;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentProfileService {

    private final StudentProfileRepository studentProfileRepository;
    private final UserRepository userRepository;
    private final AiEmbeddingCacheService aiEmbeddingCacheService;

    public StudentProfileService(
            StudentProfileRepository studentProfileRepository,
            UserRepository userRepository,
            AiEmbeddingCacheService aiEmbeddingCacheService) {
        this.studentProfileRepository = studentProfileRepository;
        this.userRepository = userRepository;
        this.aiEmbeddingCacheService = aiEmbeddingCacheService;
    }

    @Transactional(readOnly = true)
    public StudentProfileUpdateRequest getOwnProfile(Long userId) {
        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        return new StudentProfileUpdateRequest(
                profile.getCareerGoal(),
                profile.getPreferredIndustry(),
                profile.getInterests(),
                profile.getCurrentYear(),
                profile.getSkills() == null ? new ArrayList<>() : profile.getSkills());
    }

    @Transactional
    public StudentProfileUpdateRequest updateOwnProfile(Long userId, StudentProfileUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElseGet(() -> StudentProfile.builder().user(user).build());

        profile.setCareerGoal(trimToNull(request.careerGoal()));
        profile.setPreferredIndustry(trimToNull(request.preferredIndustry()));
        profile.setInterests(trimToNull(request.interests()));
        profile.setCurrentYear(trimToNull(request.currentYear()));
        if (request.skills() != null) {
            profile.setSkills(new ArrayList<>(request.skills().stream()
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .distinct()
                    .toList()));
        }
        StudentProfile saved = studentProfileRepository.save(profile);
        aiEmbeddingCacheService.invalidateAll();  // refresh semantic student vector after profile edit
        return new StudentProfileUpdateRequest(
                saved.getCareerGoal(),
                saved.getPreferredIndustry(),
                saved.getInterests(),
                saved.getCurrentYear(),
                saved.getSkills());
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
