package com.alumniconnect.repository;

import com.alumniconnect.entity.StudentProfile;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {

    @EntityGraph(attributePaths = {"user", "skills"})
    Optional<StudentProfile> findByUserId(Long userId);
}
