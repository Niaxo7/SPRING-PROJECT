package com.example.demo.service;

import com.example.demo.model.AuditAction;
import com.example.demo.model.AuditLog;
import com.example.demo.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class AuditLogService {

    private static final Logger log = LoggerFactory.getLogger(AuditLogService.class);

    private final AuditLogRepository auditLogRepository;

    public void log(String userEmail, AuditAction action, String details, String ip, boolean success) {
        AuditLog entry = new AuditLog(userEmail, action, details, ip, success);
        auditLogRepository.save(entry);
        if (success) {
            log.info("[AUDIT] {} | {} | ip={} | {}", action, userEmail, ip, details);
        } else {
            log.warn("[AUDIT] FAILED {} | {} | ip={} | {}", action, userEmail, ip, details);
        }
    }
}
