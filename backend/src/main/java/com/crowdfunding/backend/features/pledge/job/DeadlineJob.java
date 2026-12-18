package com.crowdfunding.backend.features.pledge.job;

import com.crowdfunding.backend.features.pledge.service.DeadlineService;
import java.util.concurrent.TimeUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Settles campaigns past their deadline every minute (DL1-DL4). Off when app.scheduling.enabled=false. */
@Component
public class DeadlineJob {

    private static final Logger log = LoggerFactory.getLogger(DeadlineJob.class);

    private final DeadlineService deadlineService;

    public DeadlineJob(DeadlineService deadlineService) {
        this.deadlineService = deadlineService;
    }

    @Scheduled(fixedDelay = 1, timeUnit = TimeUnit.MINUTES)
    public void settleOverdueCampaigns() {
        for (int campaignId : deadlineService.findOverdueCampaigns()) {
            // Each campaign has its own transaction, so one failure does not stop the others.
            try {
                deadlineService.settle(campaignId);
            } catch (RuntimeException ex) {
                log.error("Could not settle campaign {}", campaignId, ex);
            }
        }
    }
}
