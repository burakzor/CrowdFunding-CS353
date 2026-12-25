package com.crowdfunding.backend.features.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.security.AuthUser;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

/** Runs on a database filled with seed.sql; every test rolls back. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class AdminUserTests {

    private static final AuthUser ADMIN = new AuthUser(1, "admin", AuthUser.Role.ADMIN);
    private static final AuthUser ELIF = new AuthUser(4, "elif", AuthUser.Role.MEMBER);
    private static final String SEED_PASSWORD = "password123";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    @Test
    void deniedMemberEndpointUsesApiErrorFormat() throws Exception {
        send(get("/api/wallet"), ADMIN, "").andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.code").value("FORBIDDEN"))
                .andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void onlyConfiguredDevelopmentOriginsAreAllowed() throws Exception {
        for (String origin : new String[]{"http://localhost:3000", "http://localhost:3001"}) {
            mvc.perform(options("/api/me").header("Origin", origin).header("Access-Control-Request-Method", "GET"))
                    .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin", origin));
        }
        mvc.perform(options("/api/me").header("Origin", "https://other.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden());
    }

    @Test
    void rememberMeExtendsOnlyTheRequestedSession() throws Exception {
        var session = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
                {"login":"elif","password":"password123","accountType":"MEMBER","rememberMe":true}
                """)).andExpect(status().isOk()).andReturn().getRequest().getSession(false);
        assertThat(session.getMaxInactiveInterval()).isEqualTo(14 * 24 * 60 * 60);
    }

    @Test
    void listsUsersWithTheirRolesButNoPassword() throws Exception {
        send(get("/api/admin/users"), ADMIN, "")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(6))
                .andExpect(jsonPath("$.items.length()").value(6))
                .andExpect(jsonPath("$.items[0].password").doesNotExist())
                .andExpect(jsonPath("$.items[0].passwordHash").doesNotExist());
        send(get("/api/admin/users?q=DENIZ@"), ADMIN, "")
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.items[0].userName").value("deniz"))
                .andExpect(jsonPath("$.items[0].roles[0]").value("CREATOR"))
                .andExpect(jsonPath("$.items[0].roles[1]").value("BACKER"));
        send(get("/api/admin/users?q=platform"), ADMIN, "")
                .andExpect(jsonPath("$.items[0].roles.length()").value(1))
                .andExpect(jsonPath("$.items[0].roles[0]").value("ADMIN"));
    }

    @Test
    void filtersAndPages() throws Exception {
        send(get("/api/admin/users?status=SUSPENDED"), ADMIN, "").andExpect(jsonPath("$.total").value(0));
        send(get("/api/admin/users?size=4&page=1"), ADMIN, "")
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.total").value(6));
        // Wildcards are ordinary characters.
        send(get("/api/admin/users").param("q", "%"), ADMIN, "").andExpect(jsonPath("$.total").value(0));
        send(get("/api/admin/users?size=0"), ADMIN, "").andExpect(status().isBadRequest());
        send(get("/api/admin/users?status=GONE"), ADMIN, "").andExpect(status().isBadRequest());
    }

    @ParameterizedTest
    @CsvSource({"SUSPENDED", "DISABLED"})
    void inactiveUserCannotLogInUntilReactivated(String newStatus) throws Exception {
        login("elif", SEED_PASSWORD, "MEMBER").andExpect(status().isOk());
        changeStatus(4, newStatus).andExpect(status().isOk()).andExpect(jsonPath("$.status").value(newStatus));
        login("elif", SEED_PASSWORD, "MEMBER").andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_" + newStatus));
        login("elif", "wrong-password", "MEMBER").andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
        changeStatus(4, "ACTIVE").andExpect(status().isOk());
        login("elif", SEED_PASSWORD, "MEMBER").andExpect(status().isOk());
    }

    @ParameterizedTest
    @CsvSource({"SUSPENDED", "DISABLED"})
    void blockingEndsTheOpenSession(String newStatus) throws Exception {
        MockHttpSession session = openSession("elif", "MEMBER");
        mvc.perform(get("/api/me").session(session)).andExpect(status().isOk());

        changeStatus(4, newStatus).andExpect(status().isOk());
        mvc.perform(get("/api/me").session(session)).andExpect(status().isUnauthorized());
        assertThat(session.isInvalid()).isTrue();

        // The old session stays closed; the user logs in again.
        changeStatus(4, "ACTIVE").andExpect(status().isOk());
        mvc.perform(get("/api/me").session(openSession("elif", "MEMBER"))).andExpect(status().isOk());
    }

    @Test
    void blockedUserStillSeesPublicPages() throws Exception {
        MockHttpSession session = openSession("elif", "MEMBER");
        changeStatus(4, "SUSPENDED").andExpect(status().isOk());
        mvc.perform(get("/api/categories").session(session)).andExpect(status().isOk());
    }

    @Test
    void blockedAdminLosesAccess() throws Exception {
        create("newadmin", "newadmin@example.com", "temporary1").andExpect(status().isCreated());
        int newAdminId = jdbc.queryForObject("SELECT user_id FROM Users WHERE user_name = 'newadmin'",
                Map.of(), Integer.class);
        MockHttpSession session = (MockHttpSession) login("newadmin", "temporary1", "ADMIN")
                .andExpect(status().isOk()).andReturn().getRequest().getSession(false);
        mvc.perform(get("/api/admin/users").session(session)).andExpect(status().isOk());
        changeStatus(newAdminId, "DISABLED").andExpect(status().isOk());
        mvc.perform(get("/api/admin/users").session(session)).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "1", "2", "\"0\"", "\"1\"", "\"2\"", "true", "null"})
    void rejectsOrdinalAndNonStringStatuses(String value) throws Exception {
        send(patch("/api/admin/users/4/status"), ADMIN, "{\"status\":" + value + "}")
                .andExpect(status().isBadRequest());
    }

    @Test
    void refusesOwnAccountUnknownUserAndInvalidStatus() throws Exception {
        changeStatus(1, "DISABLED").andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("OWN_ACCOUNT"));
        changeStatus(9999, "DISABLED").andExpect(status().isNotFound());
        changeStatus(4, "GONE").andExpect(status().isBadRequest());
        send(patch("/api/admin/users/4/status"), ADMIN, "{}").andExpect(status().isBadRequest());
    }

    @Test
    void newAdminLogsInAsAdminAndHasNoWallet() throws Exception {
        create("newadmin", "newadmin@example.com", "temporary1")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.roles[0]").value("ADMIN"))
                .andExpect(jsonPath("$.status").value("ACTIVE"));
        login("newadmin", "temporary1", "ADMIN").andExpect(status().isOk());
        login("newadmin", "temporary1", "MEMBER").andExpect(status().isUnauthorized());
        assertThat(jdbc.queryForObject("""
                SELECT COUNT(*) FROM Wallet w INNER JOIN Users u ON u.user_id = w.member_id
                WHERE u.user_name = 'newadmin'
                """, Map.of(), Integer.class)).isZero();
    }

    @Test
    void refusesTakenNamesAndWeakPasswords() throws Exception {
        create("ELIF", "other@example.com", "temporary1").andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("USERNAME_TAKEN"));
        create("other", "Elif@example.com", "temporary1").andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_TAKEN"));
        create("other", "other@example.com", "short").andExpect(status().isBadRequest());
    }

    @Test
    void membersHaveNoAccess() throws Exception {
        send(get("/api/admin/users"), ELIF, "").andExpect(status().isForbidden());
        send(patch("/api/admin/users/5/status"), ELIF, "{\"status\": \"DISABLED\"}").andExpect(status().isForbidden());
        send(post("/api/admin/users"), ELIF, "{}").andExpect(status().isForbidden());
    }

    private MockHttpSession openSession(String login, String accountType) throws Exception {
        return (MockHttpSession) login(login, SEED_PASSWORD, accountType)
                .andExpect(status().isOk()).andReturn().getRequest().getSession(false);
    }

    private ResultActions changeStatus(int userId, String newStatus) throws Exception {
        return send(patch("/api/admin/users/" + userId + "/status"), ADMIN, "{\"status\": \"" + newStatus + "\"}");
    }

    private ResultActions create(String userName, String email, String password) throws Exception {
        return send(post("/api/admin/users"), ADMIN, """
                {"fullName": "New Admin", "userName": "%s", "email": "%s", "password": "%s"}
                """.formatted(userName, email, password));
    }

    private ResultActions login(String login, String password, String accountType) throws Exception {
        return mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("""
                {"login": "%s", "password": "%s", "accountType": "%s"}
                """.formatted(login, password, accountType)));
    }

    private ResultActions send(MockHttpServletRequestBuilder request, AuthUser user, String body) throws Exception {
        return mvc.perform(request.with(authentication(user.toAuthentication()))
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }
}
