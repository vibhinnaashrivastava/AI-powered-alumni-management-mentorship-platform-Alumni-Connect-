package com.alumniconnect.repository;

import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    Optional<User> findByPasswordResetToken(String token);

    boolean existsByEmailIgnoreCase(String email);

    long countByRole(Role role);

    long countByRoleAndVerificationStatus(Role role, VerificationStatus status);

    List<User> findByRoleAndVerificationStatus(Role role, VerificationStatus status);

    List<User> findByRoleAndDepartmentCodeIgnoreCase(Role role, String departmentCode);

    long countByRoleAndDepartmentCodeIgnoreCase(Role role, String departmentCode);

    long countByRoleAndDepartmentCodeIgnoreCaseAndVerificationStatus(
            Role role, String departmentCode, VerificationStatus status);
}
