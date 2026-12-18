package com.crowdfunding.backend.features.fulfillment.controller;

import com.crowdfunding.backend.features.fulfillment.dto.request.CreateReportRequest;
import com.crowdfunding.backend.features.fulfillment.dto.response.DeliveryReportResponse;
import com.crowdfunding.backend.features.fulfillment.service.DeliveryReportService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/delivery-reports")
public class DeliveryReportController {

    private final DeliveryReportService reportService;

    public DeliveryReportController(DeliveryReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DeliveryReportResponse createReport(@AuthenticationPrincipal AuthUser user,
                                               @Valid @RequestBody CreateReportRequest request) {
        return reportService.createReport(user.userId(), request);
    }

    @GetMapping("/mine")
    public List<DeliveryReportResponse> getMyReports(@AuthenticationPrincipal AuthUser user) {
        return reportService.getBackerReports(user.userId());
    }
}
