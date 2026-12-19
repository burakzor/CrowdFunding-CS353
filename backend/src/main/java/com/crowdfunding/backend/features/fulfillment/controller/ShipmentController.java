package com.crowdfunding.backend.features.fulfillment.controller;

import com.crowdfunding.backend.features.fulfillment.dto.request.CreateShipmentsRequest;
import com.crowdfunding.backend.features.fulfillment.dto.request.UpdateShipmentRequest;
import com.crowdfunding.backend.features.fulfillment.dto.response.ShipmentResponse;
import com.crowdfunding.backend.features.fulfillment.service.ShipmentService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Under /api/shipments rather than /api/campaigns, because GET /api/campaigns/** is public. */
@RestController
@RequestMapping("/api/shipments")
public class ShipmentController {

    private final ShipmentService shipmentService;

    public ShipmentController(ShipmentService shipmentService) {
        this.shipmentService = shipmentService;
    }

    @PostMapping
    public List<ShipmentResponse> createShipments(@AuthenticationPrincipal AuthUser user,
                                                  @Valid @RequestBody CreateShipmentsRequest request) {
        return shipmentService.createShipments(user.userId(), request.campaignId());
    }

    @GetMapping
    public List<ShipmentResponse> getCampaignShipments(@AuthenticationPrincipal AuthUser user,
                                                       @RequestParam int campaignId) {
        return shipmentService.getCampaignShipments(user.userId(), campaignId);
    }

    @GetMapping("/mine")
    public List<ShipmentResponse> getMyShipments(@AuthenticationPrincipal AuthUser user) {
        return shipmentService.getBackerShipments(user.userId());
    }

    @PatchMapping("/{shipmentId}")
    public ShipmentResponse updateStatus(@AuthenticationPrincipal AuthUser user, @PathVariable int shipmentId,
                                         @Valid @RequestBody UpdateShipmentRequest request) {
        return shipmentService.updateStatus(user.userId(), shipmentId, request);
    }
}
