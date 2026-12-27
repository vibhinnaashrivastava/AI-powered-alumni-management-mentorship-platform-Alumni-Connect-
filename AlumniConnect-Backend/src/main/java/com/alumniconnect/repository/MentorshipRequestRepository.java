package com.alumniconnect.repository;

import com.alumniconnect.entity.MentorshipRequest;
import com.alumniconnect.entity.MentorshipRequestStatus;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MentorshipRequestRepository extends JpaRepository<MentorshipRequest, Long> {

    @EntityGraph(attributePaths = {"student", "alumni"})
    List<MentorshipRequest> findByStudentIdOrderByCreatedAtDesc(Long studentId);

    @EntityGraph(attributePaths = {"student", "alumni"})
    List<MentorshipRequest> findByAlumniIdOrderByCreatedAtDesc(Long alumniId);

    @EntityGraph(attributePaths = {"student", "alumni"})
    Optional<MentorshipRequest> findByIdAndStudentId(Long id, Long studentId);

    @EntityGraph(attributePaths = {"student", "alumni"})
    Optional<MentorshipRequest> findByIdAndAlumniId(Long id, Long alumniId);

    boolean existsByStudentIdAndAlumniIdAndStatusIn(Long studentId, Long alumniId,
            Collection<MentorshipRequestStatus> statuses);

    long countByAlumniIdAndStatus(Long alumniId, MentorshipRequestStatus status);

    long countByStudentIdAndStatus(Long studentId, MentorshipRequestStatus status);

    @EntityGraph(attributePaths = {"student", "alumni"})
    List<MentorshipRequest> findAllByStudent_DepartmentCodeIgnoreCase(String departmentCode);
}
