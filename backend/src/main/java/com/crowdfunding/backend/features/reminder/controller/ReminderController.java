package com.crowdfunding.backend.features.reminder.controller;

import com.crowdfunding.backend.features.reminder.dto.request.ReminderRequest;
import com.crowdfunding.backend.features.reminder.dto.response.ReminderResponse;
import com.crowdfunding.backend.features.reminder.service.ReminderService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Under /api/reminders rather than /api/campaigns, because GET /api/campaigns/** is public. */
@RestController
@RequestMapping("/api/reminders")
public class ReminderController {

    private final ReminderService reminderService;

    public ReminderController(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @GetMapping
    public List<ReminderResponse> getReminders(@AuthenticationPrincipal AuthUser user) {
        return reminderService.getReminders(user.userId());
    }

    /** 204 when no reminder is set: that is a normal state, not an error. */
    @GetMapping("/{campaignId}")
    public ResponseEntity<ReminderResponse> getReminder(@AuthenticationPrincipal AuthUser user,
                                                        @PathVariable int campaignId) {
        return reminderService.getReminder(user.userId(), campaignId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping("/{campaignId}")
    public ReminderResponse setReminder(@AuthenticationPrincipal AuthUser user, @PathVariable int campaignId,
                                        @Valid @RequestBody ReminderRequest request) {
        return reminderService.setReminder(user.userId(), campaignId, request.hoursBefore());
    }

    @DeleteMapping("/{campaignId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReminder(@AuthenticationPrincipal AuthUser user, @PathVariable int campaignId) {
        reminderService.deleteReminder(user.userId(), campaignId);
    }
}
