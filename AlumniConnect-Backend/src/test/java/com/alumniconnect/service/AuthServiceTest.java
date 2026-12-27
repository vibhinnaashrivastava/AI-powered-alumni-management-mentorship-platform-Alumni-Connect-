package com.alumniconnect.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.alumniconnect.dto.RegisterRequest;
import com.alumniconnect.entity.Department;
import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.repository.AlumniProfileRepository;
import com.alumniconnect.repository.DepartmentRepository;
import com.alumniconnect.repository.StudentProfileRepository;
import com.alumniconnect.repository.UserRepository;
import com.alumniconnect.security.JwtService;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private DepartmentRepository departmentRepository;
    @Mock private AlumniProfileRepository alumniProfileRepository;
    @Mock private StudentProfileRepository studentProfileRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(
                userRepository,
                departmentRepository,
                alumniProfileRepository,
                studentProfileRepository,
                passwordEncoder,
                jwtService,
                true);
    }

    @Test
    void registerRejectsDuplicateEmail() {
        RegisterRequest request = new RegisterRequest(
                "Test Alumni", "dupe@example.edu", "Password123",
                Role.ALUMNI, "CSE", 2023, "GEC-123");

        when(userRepository.existsByEmailIgnoreCase("dupe@example.edu")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> authService.register(request));
    }

    @Test
    void registerAlumniStartsAsPendingVerification() {
        RegisterRequest request = new RegisterRequest(
                "Test Alumni", "new@example.edu", "Password123",
                Role.ALUMNI, "CSE", 2023, "GEC-123");

        when(userRepository.existsByEmailIgnoreCase("new@example.edu")).thenReturn(false);
        when(departmentRepository.findByCodeIgnoreCase("CSE"))
                .thenReturn(Optional.of(Department.builder().code("CSE").name("Computer Science").build()));
        when(passwordEncoder.encode("Password123")).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(1L);
            return saved;
        });
        when(jwtService.generateToken(1L, "new@example.edu", "ALUMNI")).thenReturn("test-token");

        var response = authService.register(request);

        assertEquals(VerificationStatus.PENDING, response.user().verificationStatus());
        assertEquals(Role.ALUMNI, response.user().role());
        assertEquals("test-token", response.token());
    }
}
