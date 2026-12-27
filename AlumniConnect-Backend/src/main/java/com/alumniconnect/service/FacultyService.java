package com.alumniconnect.service;

import com.alumniconnect.dto.FacultyOversightSummaryDto;
import com.alumniconnect.dto.FacultyProfileDto;
import com.alumniconnect.dto.FacultyProfileUpdateRequest;
import com.alumniconnect.dto.FacultyStudentDto;
import com.alumniconnect.dto.MentorshipRequestDto;
import com.alumniconnect.entity.Department;
import com.alumniconnect.entity.FacultyProfile;
import com.alumniconnect.entity.MentorshipRequest;
import com.alumniconnect.entity.MentorshipRequestStatus;
import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.StudentProfile;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ForbiddenException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.DepartmentRepository;
import com.alumniconnect.repository.FacultyProfileRepository;
import com.alumniconnect.repository.MentorshipRequestRepository;
import com.alumniconnect.repository.StudentProfileRepository;
import com.alumniconnect.repository.UserRepository;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FacultyService {

    private final FacultyProfileRepository facultyProfileRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final MentorshipRequestRepository mentorshipRequestRepository;

    public FacultyService(
            FacultyProfileRepository facultyProfileRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            StudentProfileRepository studentProfileRepository,
            MentorshipRequestRepository mentorshipRequestRepository) {
        this.facultyProfileRepository = facultyProfileRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.mentorshipRequestRepository = mentorshipRequestRepository;
    }

    @Transactional(readOnly = true)
    public FacultyProfileDto getMyProfile(Authentication authentication) {
        return getProfileDto(currentUser(authentication));
    }

    @Transactional
    public FacultyProfileDto updateMyProfile(
            Authentication authentication, FacultyProfileUpdateRequest request) {
        return updateProfile(currentUser(authentication), request);
    }

    @Transactional(readOnly = true)
    public FacultyProfileDto getProfileForUser(Long userId, Authentication authentication) {
        User caller = currentUser(authentication);
        verifyAdminOrSelf(caller, userId);
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return getProfileDto(target);
    }

    @Transactional
    public FacultyProfileDto updateProfileForUser(
            Long userId, FacultyProfileUpdateRequest request, Authentication authentication) {
        User caller = currentUser(authentication);
        verifyAdminOrSelf(caller, userId);
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return updateProfile(target, request);
    }

    @Transactional(readOnly = true)
    public FacultyOversightSummaryDto getOversightSummary(Authentication authentication) {
        String department = resolveDepartmentCode(currentUser(authentication));
        if (department == null) {
            return new FacultyOversightSummaryDto(null, null, 0, 0, 0, 0, 0, 0);
        }

        List<MentorshipRequest> requests = mentorshipRequestRepository
                .findAllByStudent_DepartmentCodeIgnoreCase(department);

        return new FacultyOversightSummaryDto(
                department,
                departmentName(department),
                userRepository.countByRoleAndDepartmentCodeIgnoreCase(Role.STUDENT, department),
                userRepository.countByRoleAndDepartmentCodeIgnoreCaseAndVerificationStatus(
                        Role.ALUMNI, department, VerificationStatus.VERIFIED),
                userRepository.countByRoleAndDepartmentCodeIgnoreCaseAndVerificationStatus(
                        Role.ALUMNI, department, VerificationStatus.PENDING),
                requests.size(),
                requests.stream().filter(r -> r.getStatus() == MentorshipRequestStatus.PENDING).count(),
                requests.stream().filter(r -> r.getStatus() == MentorshipRequestStatus.ACCEPTED).count()
        );
    }

    @Transactional(readOnly = true)
    public List<FacultyStudentDto> getOversightStudents(Authentication authentication) {
        String department = resolveDepartmentCode(currentUser(authentication));
        if (department == null) return List.of();

        Map<Long, StudentProfile> profilesByUserId = studentProfileRepository.findAll().stream()
                .filter(p -> p.getUser() != null)
                .collect(Collectors.toMap(p -> p.getUser().getId(), Function.identity(), (a, b) -> a));

        return userRepository.findByRoleAndDepartmentCodeIgnoreCase(Role.STUDENT, department).stream()
                .map(user -> FacultyStudentDto.from(user, profilesByUserId.get(user.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MentorshipRequestDto> getOversightMentorship(Authentication authentication) {
        String department = resolveDepartmentCode(currentUser(authentication));
        if (department == null) return List.of();

        return mentorshipRequestRepository.findAllByStudent_DepartmentCodeIgnoreCase(department).stream()
                .map(MentorshipRequestDto::from)
                .toList();
    }

    private FacultyProfileDto getProfileDto(User user) {
        return facultyProfileRepository.findByUserId(user.getId())
                .map(profile -> FacultyProfileDto.from(profile, departmentName(resolveDepartmentCode(user))))
                .orElseGet(() -> FacultyProfileDto.fromUser(user, departmentName(resolveDepartmentCode(user))));
    }

    private FacultyProfileDto updateProfile(User user, FacultyProfileUpdateRequest request) {
        FacultyProfile profile = facultyProfileRepository.findByUserId(user.getId())
                .orElseGet(() -> FacultyProfile.builder().user(user).build());

        if (hasText(request.departmentCode())) {
            Department department = departmentRepository.findByCodeIgnoreCase(request.departmentCode().trim())
                    .orElseThrow(() -> new BadRequestException("Invalid department selected."));
            profile.setDepartmentCode(department.getCode());
            user.setDepartmentCode(department.getCode());
            userRepository.save(user);
        }

        if (request.designation() != null) profile.setDesignation(trimToNull(request.designation()));
        if (request.officeLocation() != null) profile.setOfficeLocation(trimToNull(request.officeLocation()));
        if (request.officeHours() != null) profile.setOfficeHours(trimToNull(request.officeHours()));
        if (request.specialization() != null) profile.setSpecialization(trimToNull(request.specialization()));
        if (request.bio() != null) profile.setBio(trimToNull(request.bio()));
        if (request.profileImage() != null) profile.setProfileImage(trimToNull(request.profileImage()));

        FacultyProfile saved = facultyProfileRepository.save(profile);
        return FacultyProfileDto.from(saved, departmentName(resolveDepartmentCode(user)));
    }

    private String resolveDepartmentCode(User user) {
        FacultyProfile profile = facultyProfileRepository.findByUserId(user.getId()).orElse(null);
        String fromProfile = profile != null ? profile.getDepartmentCode() : null;
        return firstNonBlank(fromProfile, user.getDepartmentCode());
    }

    private void verifyAdminOrSelf(User caller, Long targetUserId) {
        if (caller.getRole() != Role.ADMIN && !caller.getId().equals(targetUserId)) {
            throw new ForbiddenException("You can only manage your own faculty profile.");
        }
    }

    private User currentUser(Authentication authentication) {
        return userRepository.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
    }

    private String departmentName(String code) {
        if (!hasText(code)) return null;
        return departmentRepository.findByCodeIgnoreCase(code.trim())
                .map(Department::getName)
                .orElse(code);
    }

    private String firstNonBlank(String... values) {
        for (String value : values) {
            if (hasText(value)) return value.trim();
        }
        return null;
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
