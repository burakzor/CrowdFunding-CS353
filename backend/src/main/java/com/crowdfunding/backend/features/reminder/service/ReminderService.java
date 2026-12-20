package com.crowdfunding.backend.features.reminder.service;

import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.features.reminder.dto.response.ReminderResponse;
import com.crowdfunding.backend.features.reminder.model.DueReminder;
import com.crowdfunding.backend.features.reminder.model.Reminder;
import com.crowdfunding.backend.features.reminder.model.ReminderCheck;
import com.crowdfunding.backend.features.reminder.repository.ReminderRepository;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReminderService {

    private final ReminderRepository reminderRepository;
    private final NotificationService notificationService;

    public ReminderService(ReminderRepository reminderRepository, NotificationService notificationService) {
        this.reminderRepository = reminderRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<ReminderResponse> getReminders(int backerId) {
        return reminderRepository.findByBacker(backerId).stream()
                .map(ReminderService::toResponse)
                .toList();
    }

    /** Empty when the backer has no reminder on the campaign. */
    @Transactional(readOnly = true)
    public Optional<ReminderResponse> getReminder(int backerId, int campaignId) {
        return reminderRepository.findOne(backerId, campaignId)
                .map(ReminderService::toResponse);
    }

    /** Creates the reminder or changes its hours (RM1/RM2). */
    @Transactional
    public ReminderResponse setReminder(int backerId, int campaignId, int hoursBefore) {
        ReminderCheck check = reminderRepository.checkCampaign(campaignId, hoursBefore)
                .orElseThrow(() -> new NotFoundException("CAMPAIGN_NOT_FOUND", "Campaign not found"));
        if (!check.isLive()) {
            throw notLive();
        }
        if (!check.timeAhead()) {
            throw new BusinessRuleException("REMINDER_TIME_PASSED", timePassedMessage(check.hoursLeft()));
        }
        if (reminderRepository.upsert(backerId, campaignId, hoursBefore) == 0) {
            throw notLive();
        }
        return getReminder(backerId, campaignId).orElseThrow(ReminderService::reminderNotFound);
    }

    @Transactional
    public void deleteReminder(int backerId, int campaignId) {
        if (reminderRepository.delete(backerId, campaignId) == 0) {
            throw reminderNotFound();
        }
    }

    /** J1, for the job. */
    @Transactional(readOnly = true)
    public List<DueReminder> findDueReminders() {
        return reminderRepository.findDue();
    }

    /** J2 then J3 in one transaction: notifies only if this call marked the reminder sent. */
    @Transactional
    public void sendReminder(DueReminder reminder) {
        if (reminderRepository.markSent(reminder.backerId(), reminder.campaignId()) == 0) {
            return;
        }
        notificationService.notify(reminder.backerId(), reminder.campaignId(),
                NotificationType.DEADLINE_REMINDER, reminderMessage(reminder));
    }

    private static String reminderMessage(DueReminder reminder) {
        int hours = reminder.hoursLeft();
        if (hours < 1) {
            return reminder.campaignTitle() + " ends in less than an hour.";
        }
        return reminder.campaignTitle() + " ends in about " + hours + (hours == 1 ? " hour." : " hours.");
    }

    private static String timePassedMessage(Integer hoursLeft) {
        if (hoursLeft == null || hoursLeft < 1) {
            return "Less than an hour is left until the deadline, so a reminder is no longer possible";
        }
        return "Only about " + hoursLeft + (hoursLeft == 1 ? " hour" : " hours")
                + " left until the deadline, choose at most " + hoursLeft;
    }

    private static ReminderResponse toResponse(Reminder r) {
        return new ReminderResponse(r.campaignId(), r.campaignTitle(), r.deadline(),
                r.campaignStatus(), r.hoursBefore(), r.isSent());
    }

    private static NotFoundException reminderNotFound() {
        return new NotFoundException("REMINDER_NOT_FOUND", "No reminder on this campaign");
    }

    private static BusinessRuleException notLive() {
        return new BusinessRuleException("CAMPAIGN_NOT_LIVE", "Reminders can only be set on live campaigns");
    }
}
