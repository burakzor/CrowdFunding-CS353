package com.crowdfunding.backend.features.reminder.controller;

import com.crowdfunding.backend.features.reminder.dto.request.ReminderRequest;
import com.crowdfunding.backend.features.reminder.dto.response.ReminderResponse;
import com.crowdfunding.backend.features.reminder.service.ReminderService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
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

    /** The body is null when no reminder is set. Optional writes that null; a plain null would leave the body empty. */
    @GetMapping("/{campaignId}")
    public Optional<ReminderResponse> getReminder(@AuthenticationPrincipal AuthUser user,
                                                  @PathVariable int campaignId) {
        return reminderService.getReminder(user.userId(), campaignId);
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
