package com.alumniconnect.repository;

import com.alumniconnect.entity.AlumniProfile;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface AlumniProfileRepository
        extends JpaRepository<AlumniProfile, Long>,
        JpaSpecificationExecutor<AlumniProfile> {

    @EntityGraph(attributePaths = {"user", "skills"})
    Optional<AlumniProfile> findByUserId(Long userId);

    @Override
    @EntityGraph(attributePaths = {"user", "skills"})
    Page<AlumniProfile> findAll(Specification<AlumniProfile> spec, Pageable pageable);
}
