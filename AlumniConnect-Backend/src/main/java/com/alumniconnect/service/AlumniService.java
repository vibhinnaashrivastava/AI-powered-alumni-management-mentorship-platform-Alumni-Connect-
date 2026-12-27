package com.alumniconnect.service;

import com.alumniconnect.dto.AlumniProfileDto;
import com.alumniconnect.dto.DirectoryResponse;
import com.alumniconnect.dto.ProfileUpdateRequest;
import com.alumniconnect.entity.AlumniProfile;
import com.alumniconnect.entity.Department;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.AlumniProfileRepository;
import com.alumniconnect.repository.DepartmentRepository;
import com.alumniconnect.repository.UserRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AlumniService {

    private final AlumniProfileRepository alumniProfileRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final AiEmbeddingCacheService aiEmbeddingCacheService;

    public AlumniService(
            AlumniProfileRepository alumniProfileRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            AiEmbeddingCacheService aiEmbeddingCacheService) {
        this.alumniProfileRepository = alumniProfileRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.aiEmbeddingCacheService = aiEmbeddingCacheService;
    }

    @Transactional(readOnly = true)
    public DirectoryResponse<AlumniProfileDto> getDirectory(
            String search,
            String department,
            Integer graduationYear,
            String location,
            String company,
            String industry,
            String designation,
            String skill,
            int page,
            int size) {

        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by("user.fullName").ascending());

        Specification<AlumniProfile> spec = (root, query, cb) -> {
            query.distinct(true);
            List<Predicate> predicates = new ArrayList<>();
            Join<AlumniProfile, User> user = root.join("user");

            predicates.add(cb.equal(user.get("verificationStatus"), VerificationStatus.VERIFIED));

            if (hasText(search)) {
                String term = search.trim().toLowerCase();
                List<Predicate> searchMatches = likePredicates(cb, "%" + term + "%",
                        user.get("fullName"),
                        root.get("company"),
                        root.get("currentJobTitle"),
                        root.get("industry"),
                        root.get("location"),
                        root.get("bio"));
                searchMatches.add(skillExistsPredicate(root, query, cb, term));
                predicates.add(cb.or(searchMatches.toArray(new Predicate[0])));
            }

            if (hasText(department)) {
                predicates.add(cb.equal(cb.lower(user.get("departmentCode")), department.trim().toLowerCase()));
            }
            if (graduationYear != null) {
                predicates.add(cb.equal(user.get("graduationYear"), graduationYear));
            }
            addLike(predicates, cb, location, root.get("location"));
            addLike(predicates, cb, company, root.get("company"));
            addLike(predicates, cb, industry, root.get("industry"));
            addLike(predicates, cb, designation, root.get("currentJobTitle"));
            if (hasText(skill)) {
                predicates.add(skillExistsPredicate(root, query, cb, skill.trim().toLowerCase()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<AlumniProfileDto> result = alumniProfileRepository.findAll(spec, pageable)
                .map(profile -> AlumniProfileDto.from(profile, departmentName(profile.getUser().getDepartmentCode())));
        return DirectoryResponse.from(result);
    }

    @Transactional(readOnly = true)
    public AlumniProfileDto getPublicProfile(Long id) {
        AlumniProfile profile = alumniProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alumni profile not found."));
        if (profile.getUser().getVerificationStatus() != VerificationStatus.VERIFIED) {
            throw new ResourceNotFoundException("Alumni profile not found.");
        }
        return AlumniProfileDto.from(profile, departmentName(profile.getUser().getDepartmentCode()));
    }

    @Transactional(readOnly = true)
    public AlumniProfileDto getByUserId(Long userId) {
        AlumniProfile profile = alumniProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Alumni profile not found."));
        return AlumniProfileDto.from(profile, departmentName(profile.getUser().getDepartmentCode()));
    }

    @Transactional
    public AlumniProfileDto updateOwnProfile(Long userId, ProfileUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        AlumniProfile profile = alumniProfileRepository.findByUserId(userId)
                .orElseGet(() -> AlumniProfile.builder().user(user).build());

        if (hasText(request.fullName())) {
            user.setFullName(request.fullName().trim());
        }
        if (hasText(request.department())) {
            Department department = departmentRepository.findByCodeIgnoreCase(request.department())
                    .orElseThrow(() -> new BadRequestException("Invalid department selected."));
            user.setDepartmentCode(department.getCode());
        }
        if (request.graduationYear() != null) {
            user.setGraduationYear(request.graduationYear());
        }
        userRepository.save(user);

        profile.setCurrentJobTitle(trimToNull(request.currentJobTitle()));
        profile.setCompany(trimToNull(request.company()));
        profile.setIndustry(trimToNull(request.industry()));
        profile.setDegree(trimToNull(request.degree()));
        profile.setLocation(trimToNull(request.location()));
        profile.setBio(trimToNull(request.bio()));
        profile.setLinkedinUrl(trimToNull(request.linkedinUrl()));
        profile.setPortfolioUrl(trimToNull(request.portfolioUrl()));
        profile.setGithubUrl(trimToNull(request.githubUrl()));
        profile.setMentorshipAreas(trimToNull(request.mentorshipAreas()));
        profile.setProfileImage(trimToNull(request.profileImage()));
        if (request.availableForMentorship() != null) {
            profile.setAvailableForMentorship(request.availableForMentorship());
        }
        if (request.skills() != null) {
            List<String> cleaned = request.skills().stream()
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .distinct()
                    .toList();
            profile.setSkills(new ArrayList<>(cleaned));
        }

        AlumniProfile saved = alumniProfileRepository.save(profile);
        aiEmbeddingCacheService.invalidateAll();  // refresh semantic mentor vectors after profile edit
        return AlumniProfileDto.from(saved, departmentName(user.getDepartmentCode()));
    }

    private void addLike(List<Predicate> predicates,
                         jakarta.persistence.criteria.CriteriaBuilder cb,
                         String value,
                         jakarta.persistence.criteria.Path<?>... paths) {
        if (!hasText(value)) return;
        List<Predicate> fieldMatches = likePredicates(cb, "%" + value.trim().toLowerCase() + "%", paths);
        predicates.add(cb.or(fieldMatches.toArray(new Predicate[0])));
    }

    private List<Predicate> likePredicates(
            jakarta.persistence.criteria.CriteriaBuilder cb,
            String pattern,
            jakarta.persistence.criteria.Path<?>... paths) {
        List<Predicate> fieldMatches = new ArrayList<>();
        for (var path : paths) {
            fieldMatches.add(cb.like(cb.lower(path.as(String.class)), pattern));
        }
        return fieldMatches;
    }

    private Predicate skillExistsPredicate(
            Root<AlumniProfile> root,
            jakarta.persistence.criteria.CriteriaQuery<?> query,
            jakarta.persistence.criteria.CriteriaBuilder cb,
            String value) {
        Subquery<Long> subquery = query.subquery(Long.class);
        Root<AlumniProfile> subRoot = subquery.from(AlumniProfile.class);
        Join<AlumniProfile, String> skillJoin = subRoot.join("skills");
        subquery.select(subRoot.get("id"))
                .where(cb.equal(subRoot.get("id"), root.get("id")),
                        cb.like(cb.lower(skillJoin), "%" + value + "%"));
        return cb.exists(subquery);
    }

    private String departmentName(String code) {
        if (code == null) return null;
        return departmentRepository.findByCodeIgnoreCase(code)
                .map(Department::getName)
                .orElse(code);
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
