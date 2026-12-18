package com.crowdfunding.backend.features.notification.controller;

import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.notification.dto.response.MarkedReadResponse;
import com.crowdfunding.backend.features.notification.dto.response.NotificationResponse;
import com.crowdfunding.backend.features.notification.dto.response.UnreadCountResponse;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** The frontend polls unread-count (every 10 minutes, on page load and on tab focus). */
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public PageResponse<NotificationResponse> getNotifications(
            @AuthenticationPrincipal AuthUser user,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return notificationService.getNotifications(user.userId(), page, size);
    }

    @GetMapping("/unread-count")
    public UnreadCountResponse getUnreadCount(@AuthenticationPrincipal AuthUser user) {
        return notificationService.getUnreadCount(user.userId());
    }

    @PatchMapping("/{notificationId}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markRead(@AuthenticationPrincipal AuthUser user, @PathVariable int notificationId) {
        notificationService.markRead(user.userId(), notificationId);
    }

    @PatchMapping("/read-all")
    public MarkedReadResponse markAllRead(@AuthenticationPrincipal AuthUser user) {
        return notificationService.markAllRead(user.userId());
    }

    @DeleteMapping("/{notificationId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthUser user, @PathVariable int notificationId) {
        notificationService.delete(user.userId(), notificationId);
    }
}
