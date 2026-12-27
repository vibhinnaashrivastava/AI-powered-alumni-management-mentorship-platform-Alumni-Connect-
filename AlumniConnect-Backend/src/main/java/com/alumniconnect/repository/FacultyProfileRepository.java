package com.alumniconnect.repository;

import com.alumniconnect.entity.FacultyProfile;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FacultyProfileRepository extends JpaRepository<FacultyProfile, Long> {

    Optional<FacultyProfile> findByUserId(Long userId);
}
