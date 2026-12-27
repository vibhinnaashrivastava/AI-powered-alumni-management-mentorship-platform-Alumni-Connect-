package com.alumniconnect.service;

import com.alumniconnect.dto.AuditLogDto;
import com.alumniconnect.entity.AuditLog;
import com.alumniconnect.repository.AuditLogRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/** Best-effort audit trail for admin actions (verification, moderation, cache clear, stories). */
@Service
public class AuditService {

    private static final Logger log = LoggerFactory.getLogger(AuditService.class);
    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void record(Long actorUserId, String actorEmail, String action,
                       String targetType, Long targetId, String detail) {
        try {
            auditLogRepository.save(AuditLog.builder()
                    .actorUserId(actorUserId)
                    .actorEmail(actorEmail)
                    .action(action)
                    .targetType(targetType)
                    .targetId(targetId)
                    .detail(detail == null || detail.length() <= 500 ? detail : detail.substring(0, 500))
                    .build());
        } catch (Exception exception) {
            log.warn("Could not write audit log for {}: {}", action, exception.getMessage());
        }
    }

    public List<AuditLogDto> recent() {
        return auditLogRepository.findTop100ByOrderByIdDesc().stream()
                .map(AuditLogDto::from)
                .toList();
    }
}
