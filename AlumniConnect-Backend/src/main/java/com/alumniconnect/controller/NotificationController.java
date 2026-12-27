package com.alumniconnect.controller;

import com.alumniconnect.dto.ApiResponse;
import com.alumniconnect.dto.NotificationDto;
import com.alumniconnect.security.CurrentUser;
import com.alumniconnect.service.NotificationService;
import java.util.List;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final CurrentUser currentUser;

    public NotificationController(NotificationService notificationService, CurrentUser currentUser) {
        this.notificationService = notificationService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public ApiResponse<List<NotificationDto>> myNotifications(Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("Notifications", notificationService.getMyNotifications(userId));
    }

    @GetMapping("/unread-count")
    public ApiResponse<Map<String, Long>> unreadCount(Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        return ApiResponse.of("Unread count", Map.of("count", notificationService.getUnreadCount(userId)));
    }

    @PutMapping("/{id}/read")
    public ApiResponse<Void> markRead(@PathVariable Long id, Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        notificationService.markRead(userId, id);
        return ApiResponse.of("Notification marked as read.");
    }

    @PutMapping("/read-all")
    public ApiResponse<Void> markAllRead(Authentication authentication) {
        Long userId = currentUser.get(authentication).getId();
        notificationService.markAllRead(userId);
        return ApiResponse.of("All notifications marked as read.");
    }
}
