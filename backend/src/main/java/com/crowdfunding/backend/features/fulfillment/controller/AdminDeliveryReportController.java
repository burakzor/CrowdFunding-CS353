package com.crowdfunding.backend.features.fulfillment.controller;

import com.crowdfunding.backend.features.fulfillment.dto.request.HandleReportRequest;
import com.crowdfunding.backend.features.fulfillment.dto.response.DeliveryReportResponse;
import com.crowdfunding.backend.features.fulfillment.model.ReportStatus;
import com.crowdfunding.backend.features.fulfillment.service.DeliveryReportService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/delivery-reports")
public class AdminDeliveryReportController {

    private final DeliveryReportService reportService;

    public AdminDeliveryReportController(DeliveryReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping
    public List<DeliveryReportResponse> getReports(@RequestParam(required = false) ReportStatus status) {
        return reportService.getReports(status);
    }

    @PatchMapping("/{reportId}")
    public DeliveryReportResponse handleReport(@AuthenticationPrincipal AuthUser admin, @PathVariable int reportId,
                                               @Valid @RequestBody HandleReportRequest request) {
        return reportService.handleReport(admin.userId(), reportId, request);
    }
}
