package com.alumniconnect.service;

import com.alumniconnect.entity.VerificationStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Failure-tolerant email notifications. When mail is disabled or no SMTP credentials
 * are configured, messages are logged in [DEV MODE] instead of being sent.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final boolean enabled;
    private final String from;
    private final String username;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.mail.enabled:false}") boolean enabled,
            @Value("${app.mail.from:no-reply@alumniconnect.edu}") String from,
            @Value("${spring.mail.username:}") String username) {
        this.mailSenderProvider = mailSenderProvider;
        this.enabled = enabled;
        this.from = from;
        this.username = username;
    }

    public void send(String to, String subject, String body) {
        if (!hasText(to)) return;
        try {
            JavaMailSender sender = mailSenderProvider.getIfAvailable();
            if (!enabled || sender == null || !hasText(username)) {
                log.info("[DEV MODE] Email to {}: {}", to, subject);
                return;
            }

            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(from);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body == null ? "" : body);
            sender.send(message);
            log.info("Email sent via SMTP ({}): {} -> {}", from, to, subject);
        } catch (Exception exception) {
            log.warn("[DEV MODE] Email delivery failed to {}: {} ({})",
                    to, subject, exception.getMessage());
        }
    }

    public void sendWelcome(String to, String fullName) {
        send(to, "Welcome to AlumniConnect AI",
                "Hello " + (hasText(fullName) ? fullName : "there")
                        + ",\n\nYour AlumniConnect account is ready. Alumni accounts require administrator verification before appearing in the public directory.\n\nRegards,\nAlumniConnect Team");
    }

    public void sendPasswordReset(String to, String token) {
        send(to, "AlumniConnect Password Reset",
                "Hello,\n\nUse the following token to reset your AlumniConnect password (valid for 30 minutes):\n\n"
                        + token + "\n\nIf you did not request this, you can ignore this message.\n\nRegards,\nAlumniConnect Team");
    }

    public void sendVerificationDecision(String to, String fullName, VerificationStatus status) {
        String decision = status == VerificationStatus.VERIFIED
                ? "approved. Your profile is now visible in the alumni directory and available for mentorship."
                : "not approved. Please contact your institution administrator for details.";
        send(to, "AlumniConnect Verification Update",
                "Hello " + (hasText(fullName) ? fullName : "there")
                        + ",\n\nYour alumni verification request has been " + decision
                        + "\n\nRegards,\nAlumniConnect Team");
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
