package com.alumniconnect.service;

import com.alumniconnect.dto.AuthResponse;
import com.alumniconnect.dto.ForgotPasswordRequest;
import com.alumniconnect.dto.LoginRequest;
import com.alumniconnect.dto.RegisterRequest;
import com.alumniconnect.dto.ResetPasswordRequest;
import com.alumniconnect.dto.UserDto;
import com.alumniconnect.entity.AlumniProfile;
import com.alumniconnect.entity.Department;
import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.StudentProfile;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;
import com.alumniconnect.exception.BadRequestException;
import com.alumniconnect.exception.ResourceNotFoundException;
import com.alumniconnect.repository.AlumniProfileRepository;
import com.alumniconnect.repository.DepartmentRepository;
import com.alumniconnect.repository.StudentProfileRepository;
import com.alumniconnect.repository.UserRepository;
import com.alumniconnect.security.JwtService;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final AlumniProfileRepository alumniProfileRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final boolean devMode;
    private final EmailService emailService;

    @Autowired
    public AuthService(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            AlumniProfileRepository alumniProfileRepository,
            StudentProfileRepository studentProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${app.dev-mode:true}") boolean devMode,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.alumniProfileRepository = alumniProfileRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.devMode = devMode;
        this.emailService = emailService;
    }

    public AuthService(
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            AlumniProfileRepository alumniProfileRepository,
            StudentProfileRepository studentProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            boolean devMode) {
        this(userRepository, departmentRepository, alumniProfileRepository,
                studentProfileRepository, passwordEncoder, jwtService, devMode, null);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("An account with this email already exists.");
        }

        if (request.role() == Role.ADMIN || request.role() == Role.FACULTY) {
            throw new BadRequestException("Admin and faculty accounts are created by the institution.");
        }

        Department department = departmentRepository.findByCodeIgnoreCase(request.department())
                .orElseThrow(() -> new BadRequestException("Invalid department selected."));

        if (request.graduationYear() != null
                && (request.graduationYear() < 1950 || request.graduationYear() > LocalDateTime.now().getYear() + 6)) {
            throw new BadRequestException("Enter a valid graduation year.");
        }

        User user = User.builder()
                .fullName(request.fullName().trim())
                .email(email)
                .password(passwordEncoder.encode(request.password()))
                .role(request.role())
                .departmentCode(department.getCode())
                .graduationYear(request.graduationYear())
                .collegeCode(request.collegeCode() == null ? null : request.collegeCode().trim())
                .verificationStatus(request.role() == Role.ALUMNI
                        ? VerificationStatus.PENDING : VerificationStatus.VERIFIED)
                .build();

        user = userRepository.save(user);

        if (user.getRole() == Role.ALUMNI) {
            alumniProfileRepository.save(AlumniProfile.builder().user(user).build());
        } else if (user.getRole() == Role.STUDENT) {
            studentProfileRepository.save(StudentProfile.builder().user(user).build());
        }

        if (emailService != null) {
            emailService.sendWelcome(user.getEmail(), user.getFullName());
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, "Bearer",
                "Registration successful. Alumni accounts require administrator verification.",
                toUserDto(user, department.getName()));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadRequestException("Invalid email or password."));

        if (!user.isEnabled() || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadRequestException("Invalid email or password.");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, "Bearer", "Login successful.",
                toUserDto(user, departmentName(user.getDepartmentCode())));
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return toUserDto(user, departmentName(user.getDepartmentCode()));
    }

    @Transactional
    public String forgotPassword(ForgotPasswordRequest request) {
        String email = request.email().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(email).ifPresent(user -> {
            String token = UUID.randomUUID().toString();
            user.setPasswordResetToken(token);
            user.setPasswordResetTokenExpiry(LocalDateTime.now().plusMinutes(30));
            userRepository.save(user);
            if (devMode) {
                System.out.println("[DEV MODE] Password reset token for " + email + ": " + token);
            }
            if (emailService != null) {
                emailService.sendPasswordReset(email, token);
            }
        });

        String message = "If an account exists for this email, a password reset token has been generated.";
        if (devMode) {
            User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
            if (user != null && user.getPasswordResetToken() != null) {
                message += " Dev token: " + user.getPasswordResetToken();
            }
        }
        return message;
    }

    @Transactional
    public String resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByPasswordResetToken(request.token())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token."));

        if (user.getPasswordResetTokenExpiry() == null
                || user.getPasswordResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Invalid or expired reset token.");
        }

        if (request.newPassword().length() < 8
                || !request.newPassword().matches("^(?=.*[A-Za-z])(?=.*\\d).+$")) {
            throw new BadRequestException("Password must be at least 8 characters with a letter and a number.");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setPasswordResetToken(null);
        user.setPasswordResetTokenExpiry(null);
        userRepository.save(user);
        return "Password reset successful. You can now sign in.";
    }

    private UserDto toUserDto(User user, String departmentName) {
        return UserDto.from(user, departmentName);
    }

    private String departmentName(String code) {
        if (code == null) return null;
        return departmentRepository.findByCodeIgnoreCase(code)
                .map(Department::getName)
                .orElse(code);
    }
}
