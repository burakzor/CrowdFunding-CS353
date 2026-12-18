package com.crowdfunding.backend.features.reminder.job;

import com.crowdfunding.backend.features.reminder.model.DueReminder;
import com.crowdfunding.backend.features.reminder.service.ReminderService;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Turns due reminders into notifications every minute (J1-J3). Off when app.scheduling.enabled=false. */
@Component
public class ReminderJob {

    private static final Logger log = LoggerFactory.getLogger(ReminderJob.class);

    private final ReminderService reminderService;

    public ReminderJob(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @Scheduled(fixedDelay = 1, timeUnit = TimeUnit.MINUTES)
    public void sendDueReminders() {
        for (DueReminder reminder : reminderService.findDueReminders()) {
            // Each reminder has its own transaction, so one failure does not stop the others.
            try {
                reminderService.sendReminder(reminder);
            } catch (RuntimeException ex) {
                log.error("Could not send reminder for backer {} on campaign {}",
                        reminder.backerId(), reminder.campaignId(), ex);
            }
        }
    }
}
