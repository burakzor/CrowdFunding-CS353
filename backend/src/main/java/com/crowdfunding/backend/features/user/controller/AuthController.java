package com.crowdfunding.backend.features.user.controller;

import com.crowdfunding.backend.features.user.dto.request.LoginRequest;
import com.crowdfunding.backend.features.user.dto.request.RegisterRequest;
import com.crowdfunding.backend.features.user.dto.response.MeResponse;
import com.crowdfunding.backend.features.user.service.AuthService;
import com.crowdfunding.backend.features.user.service.UserService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Logout is handled by SecurityConfig at POST /api/auth/logout. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UserService userService;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(AuthService authService, UserService userService,
                          SecurityContextRepository securityContextRepository) {
        this.authService = authService;
        this.userService = userService;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public MeResponse register(@Valid @RequestBody RegisterRequest request,
                               HttpServletRequest httpRequest, HttpServletResponse httpResponse) {
        AuthUser user = authService.register(request);
        startSession(user, httpRequest, httpResponse);
        return userService.getMe(user.userId());
    }

    @PostMapping("/login")
    public MeResponse login(@Valid @RequestBody LoginRequest request,
                            HttpServletRequest httpRequest, HttpServletResponse httpResponse) {
        AuthUser user = authService.login(request);
        startSession(user, httpRequest, httpResponse);
        return userService.getMe(user.userId());
    }

    private void startSession(AuthUser user, HttpServletRequest request, HttpServletResponse response) {
        // A new session id on login, so an id known before login cannot be reused (session fixation).
        if (request.getSession(false) != null) {
            request.changeSessionId();
        }
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(user.toAuthentication());
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, request, response);
    }
}
