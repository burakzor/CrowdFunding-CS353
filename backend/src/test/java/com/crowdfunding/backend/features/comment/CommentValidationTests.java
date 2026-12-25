package com.crowdfunding.backend.features.comment;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.security.AuthUser;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class CommentValidationTests {

    @Autowired
    private MockMvc mvc;

    @Test
    void limitsContentAndAllowsOnlyOneReplyLevel() throws Exception {
        reply(1, "a".repeat(4000)).andExpect(status().isCreated());
        reply(1, "a".repeat(4001)).andExpect(status().isBadRequest());
        reply(2, "nested reply").andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("COMMENT_PARENT_MISMATCH"));
    }

    private ResultActions reply(int parentId, String content) throws Exception {
        AuthUser user = new AuthUser(4, "elif", AuthUser.Role.MEMBER);
        return mvc.perform(post("/api/campaigns/1/comments").with(authentication(user.toAuthentication()))
                .contentType(MediaType.APPLICATION_JSON).content("""
                        {"content":"%s","parentCommentId":%d}
                        """.formatted(content, parentId)));
    }
}
