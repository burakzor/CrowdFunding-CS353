package com.crowdfunding.backend.features.fulfillment.service;

import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.fulfillment.dto.request.UpdateShipmentRequest;
import com.crowdfunding.backend.features.fulfillment.dto.response.ShipmentResponse;
import com.crowdfunding.backend.features.fulfillment.model.CampaignOwner;
import com.crowdfunding.backend.features.fulfillment.model.Shipment;
import com.crowdfunding.backend.features.fulfillment.model.ShipmentStatus;
import com.crowdfunding.backend.features.fulfillment.repository.ShipmentRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The campaign owner ships the physical rewards; a pledge has at most one shipment (K5). */
@Service
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;

    public ShipmentService(ShipmentRepository shipmentRepository) {
        this.shipmentRepository = shipmentRepository;
    }

    /** Creates the shipments that are still missing, so it is safe to call again. */
    @Transactional
    public List<ShipmentResponse> createShipments(int userId, int campaignId) {
        if (!requireOwner(userId, campaignId).status().equals("SUCCESSFUL")) {
            throw new BusinessRuleException("CAMPAIGN_NOT_FUNDED", "Only funded campaigns ship rewards");
        }
        shipmentRepository.insertMissing(campaignId);
        return toResponses(shipmentRepository.findByCampaign(campaignId));
    }

    @Transactional(readOnly = true)
    public List<ShipmentResponse> getCampaignShipments(int userId, int campaignId) {
        requireOwner(userId, campaignId);
        return toResponses(shipmentRepository.findByCampaign(campaignId));
    }

    @Transactional(readOnly = true)
    public List<ShipmentResponse> getBackerShipments(int backerId) {
        return toResponses(shipmentRepository.findByBacker(backerId));
    }

    @Transactional
    public ShipmentResponse updateStatus(int userId, int shipmentId, UpdateShipmentRequest request) {
        Shipment shipment = findShipment(shipmentId);
        if (shipment.creatorId() != userId) {
            throw notOwner();
        }
        ShipmentStatus next = request.status();
        if (!shipment.status().canBecome(next)) {
            throw new BusinessRuleException("INVALID_STATUS_CHANGE",
                    "A shipment cannot change from " + shipment.status() + " to " + next);
        }

        int updated;
        if (next == ShipmentStatus.SHIPPED) {
            shipmentRepository.fillMissingAddress(shipmentId);
            if (findShipment(shipmentId).street() == null) {
                throw new BusinessRuleException("ADDRESS_MISSING", "The backer has not entered an address yet");
            }
            updated = shipmentRepository.markShipped(shipmentId,
                    blankToNull(request.carrier()), blankToNull(request.trackingNo()));
        } else {
            updated = shipmentRepository.finish(shipmentId, next);
        }
        if (updated == 0) {
            throw new ConflictException("CONCURRENT_UPDATE", "This shipment was just changed, please reload it");
        }
        return toResponse(findShipment(shipmentId));
    }

    private CampaignOwner requireOwner(int userId, int campaignId) {
        CampaignOwner campaign = shipmentRepository.findCampaignOwner(campaignId)
                .orElseThrow(() -> new NotFoundException("CAMPAIGN_NOT_FOUND", "Campaign not found"));
        if (campaign.creatorId() != userId) {
            throw notOwner();
        }
        return campaign;
    }

    private Shipment findShipment(int shipmentId) {
        return shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new NotFoundException("SHIPMENT_NOT_FOUND", "Shipment not found"));
    }

    private static List<ShipmentResponse> toResponses(List<Shipment> shipments) {
        return shipments.stream().map(ShipmentService::toResponse).toList();
    }

    private static ShipmentResponse toResponse(Shipment s) {
        ShipmentResponse.Address address = s.street() == null ? null
                : new ShipmentResponse.Address(s.street(), s.city(), s.postalCode(), s.country());
        return new ShipmentResponse(s.shipmentId(), s.campaignId(), s.campaignTitle(), s.backerId(),
                s.backerName(), s.tierTitle(), s.regionName(), s.carrier(), s.trackingNo(), s.shipDate(),
                s.deliveredAt(), s.status().name(), address, s.estimatedDelivery(), s.late());
    }

    private static ForbiddenException notOwner() {
        return new ForbiddenException("NOT_CAMPAIGN_OWNER", "Only the campaign owner can manage its shipments");
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
