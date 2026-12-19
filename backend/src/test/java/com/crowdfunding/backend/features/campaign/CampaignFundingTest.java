package com.crowdfunding.backend.features.campaign;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.features.campaign.repository.CampaignRepository;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.features.pledge.service.PledgeReleaseService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CampaignFundingTest {
    @Mock CampaignRepository campaigns;
    @Mock NotificationService notifications;
    @Mock PledgeReleaseService releases;
    @InjectMocks CampaignService service;

    @Test
    void pledgeConfirmationCallsUnlockAfterTheHold() {
        // P2 step 4. BE3 calls this inside the transaction that inserted the HELD pledge.
        service.unlockStretchGoals(8);
        verify(campaigns).unlock(8);
        verifyNoInteractions(notifications);
    }

    @Test
    void suspensionLocksThenReleasesAndNotifiesTheTeamOnce() {
        service.changeStatus(8, "SUSPENDED");
        var order = inOrder(campaigns, releases, notifications);
        order.verify(campaigns).access(8, 0, true);
        order.verify(campaigns).transition(8, "SUSPENDED");
        order.verify(releases).releasePledges(eq(8), eq(NotificationType.CAMPAIGN_SUSPENDED), anyString());
        order.verify(notifications).notifyTeam(eq(8), eq(NotificationType.CAMPAIGN_SUSPENDED), anyString());
        verifyNoMoreInteractions(releases, notifications);
    }

    @Test
    void secondSuspensionDoesNotReleaseMoneyAgain() {
        doThrow(new ConflictException("INVALID_CAMPAIGN_TRANSITION", "Already suspended"))
                .when(campaigns).transition(8, "SUSPENDED");
        assertThrows(ConflictException.class, () -> service.changeStatus(8, "SUSPENDED"));
        verifyNoInteractions(releases, notifications);
    }

    @Test
    void successfulSettlementNotifiesBeforeCapture() {
        service.changeStatus(8, "SUCCESSFUL");
        var order = inOrder(campaigns, notifications);
        order.verify(campaigns).transition(8, "SUCCESSFUL");
        order.verify(notifications).notifyTeam(eq(8), eq(NotificationType.CAMPAIGN_FUNDED), anyString());
        order.verify(notifications).notifyBackers(eq(8), eq(NotificationType.CAMPAIGN_FUNDED), anyString());
    }

    @Test
    void failedSettlementNotifiesBeforeRefund() {
        service.changeStatus(8, "FAILED");
        var order = inOrder(campaigns, notifications);
        order.verify(campaigns).transition(8, "FAILED");
        order.verify(notifications).notifyTeam(eq(8), eq(NotificationType.CAMPAIGN_FAILED), anyString());
        order.verify(notifications).notifyBackers(eq(8), eq(NotificationType.CAMPAIGN_FAILED), anyString());
    }

    @Test
    void settlementCannotPublishACampaign() {
        assertThrows(BadRequestException.class, () -> service.changeStatus(8, "LIVE"));
        verify(campaigns, never()).transition(anyInt(), anyString());
        verifyNoInteractions(notifications);
    }

    @Test
    void repeatSettlementDoesNotNotifyTwice() {
        doThrow(new ConflictException("INVALID_CAMPAIGN_TRANSITION", "Already settled"))
                .when(campaigns).transition(8, "FAILED");
        assertThrows(ConflictException.class, () -> service.changeStatus(8, "FAILED"));
        verifyNoInteractions(notifications);
    }
}
