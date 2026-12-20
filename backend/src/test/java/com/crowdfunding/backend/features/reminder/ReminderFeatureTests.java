package com.crowdfunding.backend.features.reminder;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.security.AuthUser;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

/** Runs on a database filled with seed.sql; every test rolls back. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class ReminderFeatureTests {

    private static final int ELIF = 4; // Has a reminder on campaign 2, none on campaign 1.

    @Autowired
    private MockMvc mvc;

    @Test
    void existingReminderIsReturned() throws Exception {
        mvc.perform(get("/api/reminders/2").with(member(ELIF)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.campaignId").value(2))
                .andExpect(jsonPath("$.hoursBefore").value(24));
    }

    @Test
    void missingReminderIsNullUntilItIsSet() throws Exception {
        mvc.perform(get("/api/reminders/1").with(member(ELIF)))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(content().string("null"));
        mvc.perform(put("/api/reminders/1").with(member(ELIF))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"hoursBefore\": 48}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hoursBefore").value(48));
        mvc.perform(get("/api/reminders/1").with(member(ELIF)))
                .andExpect(status().isOk());
    }

    @Test
    void deletingAMissingReminderIsStillNotFound() throws Exception {
        mvc.perform(delete("/api/reminders/1").with(member(ELIF)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("REMINDER_NOT_FOUND"));
    }

    private static RequestPostProcessor member(int userId) {
        return authentication(new AuthUser(userId, "member" + userId, AuthUser.Role.MEMBER).toAuthentication());
    }
}
