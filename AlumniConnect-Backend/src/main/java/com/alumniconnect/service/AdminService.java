package com.alumniconnect.service;

import com.alumniconnect.dto.AdminStatsDto;
import com.alumniconnect.dto.VerificationActionRequest;
import com.alumniconnect.dto.UserDto;
import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.AlumniProfileRepository;
import com.alumniconnect.repository.DepartmentRepository;
import com.alumniconnect.repository.UserRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final AlumniProfileRepository alumniProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final AiEmbeddingCacheService aiEmbeddingCacheService;
    private final EmailService emailService;
    private final AuditService auditService;

    @Autowired
    public AdminService(
            UserRepository userRepository,
            AlumniProfileRepository alumniProfileRepository,
            DepartmentRepository departmentRepository,
            AiEmbeddingCacheService aiEmbeddingCacheService,
            EmailService emailService,
            AuditService auditService) {
        this.userRepository = userRepository;
        this.alumniProfileRepository = alumniProfileRepository;
        this.departmentRepository = departmentRepository;
        this.aiEmbeddingCacheService = aiEmbeddingCacheService;
        this.emailService = emailService;
        this.auditService = auditService;
    }

    public AdminService(
            UserRepository userRepository,
            AlumniProfileRepository alumniProfileRepository,
            DepartmentRepository departmentRepository,
            AiEmbeddingCacheService aiEmbeddingCacheService) {
        this(userRepository, alumniProfileRepository, departmentRepository,
                aiEmbeddingCacheService, null, null);
    }

    @Transactional(readOnly = true)
    public List<UserDto> getPendingVerifications() {
        return userRepository.findByRoleAndVerificationStatus(Role.ALUMNI, VerificationStatus.PENDING)
                .stream()
                .map(user -> UserDto.from(user, departmentName(user.getDepartmentCode())))
                .toList();
    }

    @Transactional
    public UserDto reviewVerification(Long userId, VerificationActionRequest request) {
        if (request.status() != VerificationStatus.VERIFIED
                && request.status() != VerificationStatus.REJECTED) {
            throw new BadRequestException("Status must be VERIFIED or REJECTED.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (user.getRole() != Role.ALUMNI) {
            throw new BadRequestException("Only alumni accounts require verification.");
        }

        user.setVerificationStatus(request.status());
        userRepository.save(user);
        aiEmbeddingCacheService.invalidateAll();  // refresh semantic mentor vectors after verification
        if (emailService != null) {
            emailService.sendVerificationDecision(user.getEmail(), user.getFullName(), request.status());
        }
        if (auditService != null) {
            auditService.record(null, "admin", "ALUMNI_VERIFICATION_REVIEWED",
                    "USER", userId, request.status().name());
        }
        return UserDto.from(user, departmentName(user.getDepartmentCode()));
    }

    @Transactional(readOnly = true)
    public AdminStatsDto getStats() {
        Map<String, Long> departmentWise = new LinkedHashMap<>();
        Map<String, Long> batchWise = new LinkedHashMap<>();
        Map<String, Long> industryWise = new LinkedHashMap<>();

        alumniProfileRepository.findAll().forEach(profile -> {
            User user = profile.getUser();
            if (user.getVerificationStatus() != VerificationStatus.VERIFIED) return;

            String department = user.getDepartmentCode() != null ? user.getDepartmentCode() : "UNKNOWN";
            departmentWise.merge(department, 1L, Long::sum);

            String batch = user.getGraduationYear() != null
                    ? String.valueOf(user.getGraduationYear()) : "UNKNOWN";
            batchWise.merge(batch, 1L, Long::sum);

            String industry = profile.getIndustry() != null && !profile.getIndustry().isBlank()
                    ? profile.getIndustry() : "Unspecified";
            industryWise.merge(industry, 1L, Long::sum);
        });

        return new AdminStatsDto(
                userRepository.count(),
                userRepository.countByRole(Role.STUDENT),
                userRepository.countByRole(Role.ALUMNI),
                userRepository.countByRoleAndVerificationStatus(Role.ALUMNI, VerificationStatus.VERIFIED),
                userRepository.countByRoleAndVerificationStatus(Role.ALUMNI, VerificationStatus.PENDING),
                departmentWise,
                batchWise,
                industryWise
        );
    }

    private String departmentName(String code) {
        if (code == null) return null;
        return departmentRepository.findByCodeIgnoreCase(code)
                .map(department -> department.getName())
                .orElse(code);
    }
}
