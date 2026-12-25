package com.crowdfunding.backend.features.fulfillment.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.fulfillment.dto.request.CreateReportRequest;
import com.crowdfunding.backend.features.fulfillment.dto.request.HandleReportRequest;
import com.crowdfunding.backend.features.fulfillment.dto.response.DeliveryReportResponse;
import com.crowdfunding.backend.features.fulfillment.model.DeliveryReport;
import com.crowdfunding.backend.features.fulfillment.model.ReportEligibility;
import com.crowdfunding.backend.features.fulfillment.model.ReportStatus;
import com.crowdfunding.backend.features.fulfillment.repository.DeliveryReportRepository;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** A backer reports an undelivered reward once per pledge (K5) and an admin decides. */
@Service
public class DeliveryReportService {

    private final DeliveryReportRepository reportRepository;
    private final NotificationService notificationService;

    public DeliveryReportService(DeliveryReportRepository reportRepository,
                                 NotificationService notificationService) {
        this.reportRepository = reportRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public DeliveryReportResponse createReport(int backerId, CreateReportRequest request) {
        ReportEligibility pledge = reportRepository.findEligibility(backerId, request.campaignId())
                .orElseThrow(() -> new NotFoundException("PLEDGE_NOT_FOUND", "You have not backed this campaign"));
        if (!pledge.collected()) {
            throw new BusinessRuleException("PLEDGE_NOT_COLLECTED", "Only rewards of funded campaigns can be reported");
        }
        if (!pledge.hasPhysicalItem()) {
            throw new BusinessRuleException("NOTHING_TO_SHIP", "This reward has only digital items");
        }
        if (pledge.delivered()) {
            throw new BusinessRuleException("ALREADY_DELIVERED", "This reward is marked as delivered");
        }
        if (!pledge.overdue()) {
            throw new BusinessRuleException("NOT_DUE_YET", "The estimated delivery date has not passed yet");
        }
        try {
            int reportId = reportRepository.insert(backerId, request.campaignId(), request.description().trim());
            return toResponse(findReport(reportId));
        } catch (DuplicateKeyException ex) {
            throw new ConflictException("ALREADY_REPORTED", "You have already reported this pledge");
        }
    }

    @Transactional(readOnly = true)
    public List<DeliveryReportResponse> getBackerReports(int backerId) {
        return reportRepository.findByBacker(backerId).stream().map(DeliveryReportService::toResponse).toList();
    }

    /** For admins. A null status lists every report. */
    @Transactional(readOnly = true)
    public List<DeliveryReportResponse> getReports(ReportStatus status) {
        return reportRepository.findByStatus(status).stream().map(DeliveryReportService::toResponse).toList();
    }

    /** Moves the report to the next status and tells the backer once it is decided. */
    @Transactional
    public DeliveryReportResponse handleReport(int adminId, int reportId, HandleReportRequest request) {
        DeliveryReport report = findReport(reportId);
        ReportStatus next = request.status();
        if (!report.status().canBecome(next)) {
            throw new BusinessRuleException("INVALID_STATUS_CHANGE",
                    "A report cannot change from " + report.status() + " to " + next);
        }
        String note = request.resolutionNote() == null || request.resolutionNote().isBlank()
                ? null : request.resolutionNote().trim();
        if (next.isFinal() && note == null) {
            throw new BadRequestException("RESOLUTION_NOTE_REQUIRED", "Explain the final decision to the backer");
        }
        if (reportRepository.updateStatus(reportId, report.status(), next, note, adminId) == 0) {
            throw new ConflictException("CONCURRENT_UPDATE", "Another administrator just changed this report");
        }
        if (next.isFinal()) {
            notificationService.notify(report.backerId(), report.campaignId(),
                    NotificationType.REPORT_RESOLVED, decisionMessage(report.campaignTitle(), next, note));
        }
        return toResponse(findReport(reportId));
    }

    private static String decisionMessage(String campaignTitle, ReportStatus status, String note) {
        String decision = status == ReportStatus.RESOLVED ? "was resolved." : "was rejected.";
        return "Your delivery report on " + campaignTitle + " " + decision + (note == null ? "" : " " + note);
    }

    private DeliveryReport findReport(int reportId) {
        return reportRepository.findById(reportId)
                .orElseThrow(() -> new NotFoundException("REPORT_NOT_FOUND", "Delivery report not found"));
    }

    private static DeliveryReportResponse toResponse(DeliveryReport r) {
        return new DeliveryReportResponse(r.reportId(), r.campaignId(), r.campaignTitle(), r.creatorName(),
                r.backerId(), r.backerName(), r.description(), r.reportDate(), r.status().name(),
                r.resolutionNote(), r.handledDate(), r.shipmentStatus(), r.carrier(), r.trackingNo(),
                r.deliveredAt(), r.estimatedDelivery(), r.late());
    }
}
