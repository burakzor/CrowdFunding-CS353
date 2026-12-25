package com.crowdfunding.backend.features.fulfillment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.security.AuthUser;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

/** Runs on a database filled with seed.sql; every test rolls back. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class FulfillmentFeatureTests {

    private static final int ADMIN = 1;
    private static final int MERT = 3;   // Owns campaign 5.
    private static final int ELIF = 4;   // The reward of campaign 5 arrived on time.
    private static final int CAN = 5;
    private static final int ZEYNEP = 6; // The reward is late and already reported.

    @Autowired
    private MockMvc mvc;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    // Shipments

    @Test
    void ownerSeesShipmentsAndWhichAreLate() throws Exception {
        mvc.perform(get("/api/shipments?campaignId=5").with(member(MERT)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].status").value("DELIVERED"))
                .andExpect(jsonPath("$[0].late").value(false))
                .andExpect(jsonPath("$[1].status").value("SHIPPED"))
                .andExpect(jsonPath("$[1].late").value(true))
                .andExpect(jsonPath("$[1].address.city").value("Paris"));
        mvc.perform(get("/api/shipments?campaignId=5").with(member(ELIF))).andExpect(status().isForbidden());
    }

    @Test
    void deliveryAfterTheEstimateIsLate() throws Exception {
        jdbc.update("UPDATE Shipment SET delivered_at = CURRENT_TIMESTAMP - INTERVAL '5 days' WHERE backer_id = 4",
                Map.of());
        mvc.perform(get("/api/shipments/mine").with(member(ELIF)))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].late").value(true));
    }

    @Test
    void createsOnlyMissingShipmentsWithTheBackersAddress() throws Exception {
        jdbc.update("DELETE FROM Shipment WHERE backer_id = 6", Map.of());
        send(post("/api/shipments"), member(MERT), "{\"campaignId\": 5}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].status").value("DELIVERED"))
                .andExpect(jsonPath("$[1].status").value("PREPARING"))
                .andExpect(jsonPath("$[1].address.street").value("Rue de Rivoli 20"));
        send(post("/api/shipments"), member(MERT), "{\"campaignId\": 5}")
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void createsNothingForDigitalTiers() throws Exception {
        jdbc.update("DELETE FROM Shipment", Map.of());
        jdbc.update("DELETE FROM Includes WHERE campaign_id = 5 AND item_id = 6", Map.of());
        send(post("/api/shipments"), member(MERT), "{\"campaignId\": 5}")
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void refusesShipmentsOfRunningCampaign() throws Exception {
        send(post("/api/shipments"), member(MERT), "{\"campaignId\": 2}")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("CAMPAIGN_NOT_FUNDED"));
        send(post("/api/shipments"), member(ELIF), "{\"campaignId\": 5}").andExpect(status().isForbidden());
    }

    @Test
    void shipsThenDelivers() throws Exception {
        int id = preparingShipment();
        send(patch("/api/shipments/" + id), member(MERT),
                "{\"status\": \"SHIPPED\", \"carrier\": \"DHL\", \"trackingNo\": \"X1\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.carrier").value("DHL"))
                .andExpect(jsonPath("$.shipDate").isNotEmpty());
        send(patch("/api/shipments/" + id), member(MERT), "{\"status\": \"DELIVERED\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trackingNo").value("X1"))
                .andExpect(jsonPath("$.deliveredAt").isNotEmpty());
        send(patch("/api/shipments/" + id), member(MERT), "{\"status\": \"LOST\"}")
                .andExpect(jsonPath("$.code").value("INVALID_STATUS_CHANGE"));
    }

    @Test
    void cannotSkipShippingOrChangeAnothersShipment() throws Exception {
        int id = preparingShipment();
        send(patch("/api/shipments/" + id), member(MERT), "{\"status\": \"DELIVERED\"}")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("INVALID_STATUS_CHANGE"));
        send(patch("/api/shipments/" + id), member(ZEYNEP), "{\"status\": \"SHIPPED\"}")
                .andExpect(status().isForbidden());
        send(patch("/api/shipments/9999"), member(MERT), "{\"status\": \"SHIPPED\"}")
                .andExpect(status().isNotFound());
    }

    @Test
    void teamMemberManagesShipmentsToo() throws Exception {
        int id = preparingShipment();
        send(patch("/api/shipments/" + id), member(CAN), "{\"status\": \"SHIPPED\"}").andExpect(status().isForbidden());
        // An invitation that is not accepted gives no access.
        jdbc.update("INSERT INTO TeamInvitation (campaign_id, member_id, role) VALUES (5, 5, 'OTHER')", Map.of());
        send(patch("/api/shipments/" + id), member(CAN), "{\"status\": \"SHIPPED\"}").andExpect(status().isForbidden());
        jdbc.update("INSERT INTO TeamMember (campaign_id, member_id, role) VALUES (5, 5, 'OTHER')", Map.of());
        send(patch("/api/shipments/" + id), member(CAN), "{\"status\": \"SHIPPED\"}").andExpect(status().isOk());
        mvc.perform(get("/api/shipments?campaignId=5").with(member(CAN))).andExpect(status().isOk());
    }

    @Test
    void waitsForTheBackersAddress() throws Exception {
        jdbc.update("UPDATE Backer SET street = NULL, city = NULL, postal_code = NULL, country = NULL "
                + "WHERE user_id = 6", Map.of());
        int id = preparingShipment();
        send(patch("/api/shipments/" + id), member(MERT), "{\"status\": \"SHIPPED\"}")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("ADDRESS_MISSING"));
        jdbc.update("UPDATE Backer SET street = 'S', city = 'Lyon', postal_code = '1', country = 'France' "
                + "WHERE user_id = 6", Map.of());
        send(patch("/api/shipments/" + id), member(MERT), "{\"status\": \"SHIPPED\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.address.city").value("Lyon"));
    }

    // Delivery reports

    @Test
    void backerReportsOverduePledgeEvenIfItWasNeverShipped() throws Exception {
        jdbc.update("DELETE FROM Shipment WHERE backer_id = 4", Map.of());
        report(ELIF, 5).andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andExpect(jsonPath("$.shipmentStatus").isEmpty());
        mvc.perform(get("/api/delivery-reports/mine").with(member(ELIF)))
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void refusesReportOfDeliveredOrNotYetDueReward() throws Exception {
        report(ELIF, 5).andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("ALREADY_DELIVERED"));
        jdbc.update("UPDATE Shipment SET status = 'SHIPPED', delivered_at = NULL WHERE backer_id = 4", Map.of());
        jdbc.update("UPDATE Ships SET estimated_delivery_date = CURRENT_DATE WHERE item_id = 6", Map.of());
        report(ELIF, 5).andExpect(jsonPath("$.code").value("NOT_DUE_YET"));
        jdbc.update("UPDATE Shipment SET status = 'LOST' WHERE backer_id = 4", Map.of());
        report(ELIF, 5).andExpect(status().isCreated());
    }

    @Test
    void requiresANewNoteForEachFinalDecision() throws Exception {
        handle("IN_REVIEW");
        int reportId = jdbc.queryForObject("SELECT report_id FROM DeliveryReport WHERE backer_id = 6",
                Map.of(), Integer.class);
        for (String body : new String[]{"{\"status\":\"RESOLVED\"}", "{\"status\":\"REJECTED\",\"resolutionNote\":\"   \"}"}) {
            send(patch("/api/admin/delivery-reports/" + reportId), admin(), body)
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("RESOLUTION_NOTE_REQUIRED"));
        }
        assertThat(notifications()).isZero();
    }

    @Test
    void refusesSecondReport() throws Exception {
        report(ZEYNEP, 5).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("ALREADY_REPORTED"));
    }

    @Test
    void refusesReportWithoutCollectedPhysicalPledge() throws Exception {
        report(CAN, 5).andExpect(status().isNotFound());
        report(ELIF, 1).andExpect(jsonPath("$.code").value("PLEDGE_NOT_COLLECTED"));
        jdbc.update("DELETE FROM Includes WHERE campaign_id = 5 AND item_id = 6", Map.of());
        report(ELIF, 5).andExpect(jsonPath("$.code").value("NOTHING_TO_SHIP"));
    }

    @Test
    void adminFiltersReports() throws Exception {
        mvc.perform(get("/api/admin/delivery-reports").with(admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].backerName").value("zeynep"))
                .andExpect(jsonPath("$[0].creatorName").value("mert"))
                .andExpect(jsonPath("$[0].late").value(true));
        mvc.perform(get("/api/admin/delivery-reports?status=RESOLVED").with(admin()))
                .andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get("/api/admin/delivery-reports").with(member(MERT))).andExpect(status().isForbidden());
    }

    @Test
    void adminReviewsThenResolvesAndTheBackerIsNotifiedOnce() throws Exception {
        handle("IN_REVIEW").andExpect(status().isOk()).andExpect(jsonPath("$.handledDate").isNotEmpty());
        assertThat(notifications()).isZero();
        handle("RESOLVED").andExpect(status().isOk()).andExpect(jsonPath("$.resolutionNote").value("Resent."));
        assertThat(notifications()).isEqualTo(1);
        handle("REJECTED").andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("INVALID_STATUS_CHANGE"));
        assertThat(notifications()).isEqualTo(1);
    }

    private int preparingShipment() {
        jdbc.update("DELETE FROM Shipment WHERE backer_id = 6", Map.of());
        return jdbc.queryForObject("""
                INSERT INTO Shipment (backer_id, campaign_id, street, city, postal_code, country)
                SELECT user_id, 5, street, city, postal_code, country FROM Backer WHERE user_id = 6
                RETURNING shipment_id
                """, Map.of(), Integer.class);
    }

    private ResultActions report(int userId, int campaignId) throws Exception {
        return send(post("/api/delivery-reports"), member(userId),
                "{\"campaignId\": " + campaignId + ", \"description\": \"It never arrived.\"}");
    }

    private ResultActions handle(String newStatus) throws Exception {
        int reportId = jdbc.queryForObject("SELECT report_id FROM DeliveryReport WHERE backer_id = 6",
                Map.of(), Integer.class);
        return send(patch("/api/admin/delivery-reports/" + reportId), admin(),
                "{\"status\": \"" + newStatus + "\", \"resolutionNote\": \"Resent.\"}");
    }

    private int notifications() {
        return jdbc.queryForObject("SELECT COUNT(*) FROM Notification WHERE type = 'REPORT_RESOLVED' AND member_id = 6",
                Map.of(), Integer.class);
    }

    private ResultActions send(MockHttpServletRequestBuilder request, RequestPostProcessor user, String body)
            throws Exception {
        return mvc.perform(request.with(user).contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private static RequestPostProcessor member(int userId) {
        return authentication(new AuthUser(userId, "member" + userId, AuthUser.Role.MEMBER).toAuthentication());
    }

    private static RequestPostProcessor admin() {
        return authentication(new AuthUser(ADMIN, "admin", AuthUser.Role.ADMIN).toAuthentication());
    }
}
