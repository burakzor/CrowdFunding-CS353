package com.crowdfunding.backend.security;

import java.io.Serializable;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

/**
 * The logged-in user, kept in the HTTP session.
 * Controllers read it with {@code @AuthenticationPrincipal AuthUser user}.
 */
public record AuthUser(int userId, String userName, Role role) implements Serializable {

    public enum Role { ADMIN, MEMBER }

    /** The Authentication that the login endpoint stores in the session. */
    public Authentication toAuthentication() {
        return UsernamePasswordAuthenticationToken.authenticated(
                this, null, List.of(new SimpleGrantedAuthority("ROLE_" + role.name())));
    }
}
