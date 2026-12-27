package com.alumniconnect.config;

import com.alumniconnect.entity.AlumniProfile;
import com.alumniconnect.entity.Department;
import com.alumniconnect.entity.Event;
import com.alumniconnect.entity.FacultyProfile;
import com.alumniconnect.entity.JobPosting;
import com.alumniconnect.entity.JobType;
import com.alumniconnect.entity.ModerationStatus;
import com.alumniconnect.entity.Role;
import com.alumniconnect.entity.StudentProfile;
import com.alumniconnect.entity.SuccessStory;
import com.alumniconnect.entity.User;
import com.alumniconnect.entity.VerificationStatus;
import com.alumniconnect.repository.AlumniProfileRepository;
import com.alumniconnect.repository.DepartmentRepository;
import com.alumniconnect.repository.EventRepository;
import com.alumniconnect.repository.FacultyProfileRepository;
import com.alumniconnect.repository.JobPostingRepository;
import com.alumniconnect.repository.StudentProfileRepository;
import com.alumniconnect.repository.SuccessStoryRepository;
import com.alumniconnect.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AlumniProfileRepository alumniProfileRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final FacultyProfileRepository facultyProfileRepository;
    private final SuccessStoryRepository successStoryRepository;
    private final JobPostingRepository jobPostingRepository;
    private final EventRepository eventRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            DepartmentRepository departmentRepository,
            UserRepository userRepository,
            AlumniProfileRepository alumniProfileRepository,
            StudentProfileRepository studentProfileRepository,
            FacultyProfileRepository facultyProfileRepository,
            SuccessStoryRepository successStoryRepository,
            JobPostingRepository jobPostingRepository,
            EventRepository eventRepository,
            PasswordEncoder passwordEncoder) {
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.alumniProfileRepository = alumniProfileRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.facultyProfileRepository = facultyProfileRepository;
        this.successStoryRepository = successStoryRepository;
        this.jobPostingRepository = jobPostingRepository;
        this.eventRepository = eventRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedDepartments();

        String password = passwordEncoder.encode("Alumni@123");

        if (userRepository.count() > 0) {
            seedFaculty(password);
            seedDemoContent();
            return;
        }

        seedAdmin(password);
        seedStudent(password);
        seedFaculty(password);

        List<SeedAlumni> samples = List.of(
                new SeedAlumni("Aarav Sharma", "aarav.sharma@alumniconnect.edu", "CSE", 2022,
                        "Software Engineer", "Microsoft", "Information Technology",
                        "Bengaluru, India", List.of("Java", "Spring Boot", "MySQL"),
                        "Backend engineer passionate about scalable systems and mentoring students.", VerificationStatus.VERIFIED),
                new SeedAlumni("Ananya Verma", "ananya.verma@alumniconnect.edu", "IT", 2023,
                        "Frontend Developer", "Infosys", "Information Technology",
                        "Pune, India", List.of("React", "JavaScript", "CSS"),
                        "Frontend developer focused on accessible, user-friendly web applications.", VerificationStatus.VERIFIED),
                new SeedAlumni("Rohan Singh", "rohan.singh@alumniconnect.edu", "CSE", 2021,
                        "Backend Developer", "TCS", "Software Development",
                        "Noida, India", List.of("Java", "Spring Boot", "PostgreSQL", "Docker"),
                        "Building reliable APIs and distributed backend services.", VerificationStatus.VERIFIED),
                new SeedAlumni("Priya Gupta", "priya.gupta@alumniconnect.edu", "ECE", 2022,
                        "Electronics Engineer", "Samsung", "Electronics",
                        "Noida, India", List.of("Embedded Systems", "C++", "IoT"),
                        "Working on embedded firmware and connected devices.", VerificationStatus.VERIFIED),
                new SeedAlumni("Karan Patel", "karan.patel@alumniconnect.edu", "IT", 2020,
                        "Cloud Engineer", "Amazon", "Cloud Computing",
                        "Hyderabad, India", List.of("AWS", "Docker", "Kubernetes"),
                        "Helping teams migrate workloads to resilient cloud architectures.", VerificationStatus.VERIFIED),
                new SeedAlumni("Sneha Mishra", "sneha.mishra@alumniconnect.edu", "CSE", 2024,
                        "Data Analyst", "Accenture", "Data Analytics",
                        "Bengaluru, India", List.of("SQL", "Python", "Power BI"),
                        "Turning messy datasets into clear business insights.", VerificationStatus.VERIFIED),
                new SeedAlumni("Aditya Kumar", "aditya.kumar@alumniconnect.edu", "ME", 2021,
                        "Mechanical Engineer", "Larsen & Toubro", "Manufacturing",
                        "Mumbai, India", List.of("CAD", "Design", "Manufacturing"),
                        "Designing industrial equipment and production processes.", VerificationStatus.VERIFIED),
                new SeedAlumni("Neha Singh", "neha.singh@alumniconnect.edu", "EE", 2023,
                        "Electrical Engineer", "Siemens", "Energy",
                        "Gurugram, India", List.of("Electrical Design", "MATLAB", "PLC"),
                        "Automation and control systems engineer.", VerificationStatus.VERIFIED),
                new SeedAlumni("Rahul Yadav", "rahul.yadav@alumniconnect.edu", "CE", 2022,
                        "Civil Engineer", "AECOM", "Infrastructure",
                        "Lucknow, India", List.of("AutoCAD", "Structures", "Planning"),
                        "Structural planning for sustainable infrastructure.", VerificationStatus.VERIFIED),
                new SeedAlumni("Meera Nair", "meera.nair@alumniconnect.edu", "CSE", 2025,
                        "Associate Developer", "IBM", "Information Technology",
                        "Pune, India", List.of("Java", "SQL", "Spring Boot"),
                        "Recently graduated and eager to guide juniors.", VerificationStatus.PENDING)
        );

        samples.forEach(sample -> seedAlumni(sample, password));
        seedDemoContent();
    }

    /** Consented stories plus sample approved/pending jobs & events for the moderation queue. */
    private void seedDemoContent() {
        if (successStoryRepository.count() == 0) {
            seedStory("aarav.sharma@alumniconnect.edu", "Building a career in software engineering",
                    "Started as a campus placement trainee and grew into a backend engineer at Microsoft. "
                            + "Consistent fundamentals, project depth and mentor feedback made the difference.",
                    "Career");
            seedStory("rohan.singh@alumniconnect.edu", "Giving back through mentorship",
                    "Guiding final-year students through Java/Spring Boot interview preparation and system design "
                            + "has been the most rewarding part of my alumni journey.",
                    "Mentorship");
            seedStory("ananya.verma@alumniconnect.edu", "From graduate to frontend developer",
                    "Sharpening React and accessibility skills, contributing to open source, and asking seniors "
                            + "for regular code reviews helped me land my first role.",
                    "Career");
        }
        if (jobPostingRepository.count() == 0) {
            User admin = userRepository.findByEmailIgnoreCase("admin@alumniconnect.edu").orElse(null);
            User aarav = userRepository.findByEmailIgnoreCase("aarav.sharma@alumniconnect.edu").orElse(null);
            if (admin != null) {
                jobPostingRepository.save(JobPosting.builder()
                        .title("Graduate Software Engineer")
                        .company("Microsoft")
                        .location("Bengaluru, India")
                        .type(JobType.JOB)
                        .description("Entry-level backend role for 2024-2026 graduates. Java, SQL and cloud fundamentals.")
                        .skills("Java, Spring Boot, SQL")
                        .applyUrl("https://careers.microsoft.com/")
                        .postedBy(admin)
                        .active(true)
                        .moderationStatus(ModerationStatus.APPROVED)
                        .build());
                jobPostingRepository.save(JobPosting.builder()
                        .title("Summer Backend Internship")
                        .company("TCS")
                        .location("Noida, India")
                        .type(JobType.INTERNSHIP)
                        .description("8-week paid internship for pre-final year students interested in API development.")
                        .skills("Java, REST, MySQL")
                        .postedBy(admin)
                        .active(true)
                        .moderationStatus(ModerationStatus.APPROVED)
                        .build());
            }
            if (aarav != null) {
                jobPostingRepository.save(JobPosting.builder()
                        .title("Campus Ambassador - Tech Community")
                        .company("Developer Guild")
                        .location("Remote")
                        .type(JobType.INTERNSHIP)
                        .description("Alumni-submitted opportunity awaiting administrator moderation.")
                        .skills("Communication, Technical Events")
                        .postedBy(aarav)
                        .active(true)
                        .moderationStatus(ModerationStatus.PENDING)
                        .build());
            }
        }
        if (eventRepository.count() == 0) {
            User admin = userRepository.findByEmailIgnoreCase("admin@alumniconnect.edu").orElse(null);
            User faculty = userRepository.findByEmailIgnoreCase("faculty@alumniconnect.edu").orElse(null);
            User aarav = userRepository.findByEmailIgnoreCase("aarav.sharma@alumniconnect.edu").orElse(null);
            if (admin != null) {
                eventRepository.save(Event.builder()
                        .title("Alumni Career Conclave 2026")
                        .description("Panel discussion with verified alumni across software, cloud and analytics.")
                        .category("Career")
                        .location("Main Auditorium")
                        .mode("OFFLINE")
                        .startAt(LocalDateTime.now().plusDays(14))
                        .endAt(LocalDateTime.now().plusDays(14).plusHours(3))
                        .createdBy(admin)
                        .active(true)
                        .moderationStatus(ModerationStatus.APPROVED)
                        .build());
            }
            if (faculty != null) {
                eventRepository.save(Event.builder()
                        .title("SDE Interview Preparation Workshop")
                        .description("Faculty-led workshop on DSA, project deep-dives and resume review.")
                        .category("Workshop")
                        .location("Seminar Hall B")
                        .mode("HYBRID")
                        .startAt(LocalDateTime.now().plusDays(7))
                        .endAt(LocalDateTime.now().plusDays(7).plusHours(2))
                        .createdBy(faculty)
                        .active(true)
                        .moderationStatus(ModerationStatus.APPROVED)
                        .build());
            }
            if (aarav != null) {
                eventRepository.save(Event.builder()
                        .title("Alumni-Led Mock Interviews")
                        .description("Alumni-proposed mock interview drive awaiting administrator approval.")
                        .category("Mentorship")
                        .location("Online")
                        .mode("ONLINE")
                        .startAt(LocalDateTime.now().plusDays(21))
                        .createdBy(aarav)
                        .active(true)
                        .moderationStatus(ModerationStatus.PENDING)
                        .build());
            }
        }
    }

    private void seedStory(String email, String title, String description, String category) {
        userRepository.findByEmailIgnoreCase(email).ifPresent(user ->
                successStoryRepository.save(SuccessStory.builder()
                        .alumniUserId(user.getId())
                        .title(title)
                        .description(description)
                        .category(category)
                        .consentGiven(true)
                        .moderationStatus(ModerationStatus.APPROVED)
                        .build()));
    }

    private void seedDepartments() {
        if (departmentRepository.count() > 0) return;
        departmentRepository.saveAll(List.of(
                dept("CSE", "Computer Science & Engineering"),
                dept("IT", "Information Technology"),
                dept("ECE", "Electronics & Communication Engineering"),
                dept("EE", "Electrical Engineering"),
                dept("ME", "Mechanical Engineering"),
                dept("CE", "Civil Engineering"),
                dept("OTHER", "Other")
        ));
    }

    private Department dept(String code, String name) {
        return Department.builder().code(code).name(name).build();
    }

    private void seedAdmin(String password) {
        userRepository.save(User.builder()
                .fullName("Institution Administrator")
                .email("admin@alumniconnect.edu")
                .password(password)
                .role(Role.ADMIN)
                .departmentCode("CSE")
                .emailVerified(true)
                .verificationStatus(VerificationStatus.VERIFIED)
                .build());
    }

    private void seedStudent(String password) {
        User student = userRepository.save(User.builder()
                .fullName("Aman Verma")
                .email("student@alumniconnect.edu")
                .password(password)
                .role(Role.STUDENT)
                .departmentCode("CSE")
                .graduationYear(2027)
                .collegeCode("GEC-2027-041")
                .emailVerified(true)
                .verificationStatus(VerificationStatus.VERIFIED)
                .build());

        studentProfileRepository.save(StudentProfile.builder()
                .user(student)
                .careerGoal("Java Backend Developer")
                .preferredIndustry("IT")
                .interests("Backend Development, Spring Boot, Databases")
                .currentYear("Third Year")
                .skills(List.of("Java", "SQL", "Spring Boot"))
                .build());
    }

    private void seedFaculty(String password) {
        String email = "faculty@alumniconnect.edu";
        User faculty = userRepository.findByEmailIgnoreCase(email).orElseGet(() -> userRepository.save(User.builder()
                .fullName("Dr. Priya Nair")
                .email(email)
                .password(password)
                .role(Role.FACULTY)
                .departmentCode("CSE")
                .emailVerified(true)
                .verificationStatus(VerificationStatus.VERIFIED)
                .build()));

        if (facultyProfileRepository.findByUserId(faculty.getId()).isEmpty()) {
            facultyProfileRepository.save(FacultyProfile.builder()
                    .user(faculty)
                    .designation("Associate Professor")
                    .departmentCode("CSE")
                    .officeLocation("Block B, Room 304")
                    .officeHours("Mon - Fri, 10:00 AM - 12:00 PM")
                    .specialization("Software Engineering, Distributed Systems, Career Guidance")
                    .bio("Faculty advisor supporting student career readiness and alumni mentorship.")
                    .build());
        }
    }

    private void seedAlumni(SeedAlumni sample, String password) {
        User user = userRepository.save(User.builder()
                .fullName(sample.fullName())
                .email(sample.email())
                .password(password)
                .role(Role.ALUMNI)
                .departmentCode(sample.department())
                .graduationYear(sample.graduationYear())
                .collegeCode("GEC-ALUMNI-" + sample.graduationYear())
                .emailVerified(true)
                .verificationStatus(sample.status())
                .build());

        alumniProfileRepository.save(AlumniProfile.builder()
                .user(user)
                .currentJobTitle(sample.jobTitle())
                .company(sample.company())
                .industry(sample.industry())
                .degree("B.Tech")
                .location(sample.location())
                .skills(new java.util.ArrayList<>(sample.skills()))
                .bio(sample.bio())
                .mentorshipAreas("Career Guidance, " + sample.jobTitle())
                .availableForMentorship(sample.status() == VerificationStatus.VERIFIED)
                .linkedinUrl("https://www.linkedin.com/")
                .build());
    }

    private record SeedAlumni(
            String fullName,
            String email,
            String department,
            int graduationYear,
            String jobTitle,
            String company,
            String industry,
            String location,
            List<String> skills,
            String bio,
            VerificationStatus status
    ) {
    }
}
