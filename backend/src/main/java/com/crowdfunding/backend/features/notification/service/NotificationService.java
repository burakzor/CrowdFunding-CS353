package com.crowdfunding.backend.features.notification.service;

import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.notification.dto.response.MarkedReadResponse;
import com.crowdfunding.backend.features.notification.dto.response.NotificationResponse;
import com.crowdfunding.backend.features.notification.dto.response.UnreadCountResponse;
import com.crowdfunding.backend.features.notification.model.Notification;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.repository.NotificationRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The only writer of the Notification table (besides trigger T2). Other features
 * call notify, notifyBackers or notifyTeam with a message they write themselves;
 * these join the caller's transaction, so a failed action sends nothing.
 */
@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<NotificationResponse> getNotifications(int memberId, int page, int size) {
        List<NotificationResponse> items = notificationRepository
                .findPage(memberId, size, (long) page * size).stream()
                .map(NotificationService::toResponse)
                .toList();
        return PageResponse.of(items, page, size, notificationRepository.countAll(memberId));
    }

    @Transactional(readOnly = true)
    public UnreadCountResponse getUnreadCount(int memberId) {
        return new UnreadCountResponse(notificationRepository.countUnread(memberId));
    }

    @Transactional
    public void markRead(int memberId, int notificationId) {
        if (notificationRepository.markRead(notificationId, memberId) == 0) {
            throw notFound();
        }
    }

    @Transactional
    public MarkedReadResponse markAllRead(int memberId) {
        return new MarkedReadResponse(notificationRepository.markAllRead(memberId));
    }

    @Transactional
    public void delete(int memberId, int notificationId) {
        if (notificationRepository.delete(notificationId, memberId) == 0) {
            throw notFound();
        }
    }

    /** One member, e.g. a deadline reminder (J3) or being added to a team. */
    @Transactional
    public void notify(int memberId, int campaignId, NotificationType type, String message) {
        notificationRepository.insert(memberId, campaignId, type, message);
    }

    /**
     * Every backer whose pledge to the campaign is still HELD. Call it before the
     * pledges change status (collected, released). Returns how many were notified.
     */
    @Transactional
    public int notifyBackers(int campaignId, NotificationType type, String message) {
        return notificationRepository.insertForHeldBackers(campaignId, type, message);
    }

    /** The creator and every team member of the campaign. Returns how many were notified. */
    @Transactional
    public int notifyTeam(int campaignId, NotificationType type, String message) {
        return notificationRepository.insertForTeam(campaignId, type, message);
    }

    private static NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(n.notificationId(), n.type().name(), n.message(),
                n.createdAt(), n.isRead(), n.campaignId(), n.campaignTitle());
    }

    private static NotFoundException notFound() {
        return new NotFoundException("NOTIFICATION_NOT_FOUND", "Notification not found");
    }
}
