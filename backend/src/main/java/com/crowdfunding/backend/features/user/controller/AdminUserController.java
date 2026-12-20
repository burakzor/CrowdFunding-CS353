package com.crowdfunding.backend.features.user.controller;

import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.user.dto.request.CreateAdminRequest;
import com.crowdfunding.backend.features.user.dto.request.UpdateStatusRequest;
import com.crowdfunding.backend.features.user.dto.response.UserSummaryResponse;
import com.crowdfunding.backend.features.user.model.AccountStatus;
import com.crowdfunding.backend.features.user.service.AuthService;
import com.crowdfunding.backend.features.user.service.UserService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final UserService userService;
    private final AuthService authService;

    public AdminUserController(UserService userService, AuthService authService) {
        this.userService = userService;
        this.authService = authService;
    }

    @GetMapping
    public PageResponse<UserSummaryResponse> list(@RequestParam(defaultValue = "") String q,
                                                  @RequestParam(required = false) AccountStatus status,
                                                  @RequestParam(defaultValue = "0") int page,
                                                  @RequestParam(defaultValue = "20") int size) {
        return userService.getUsers(q, status, page, size);
    }

    /** Administrators cannot register themselves; only another administrator creates them. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserSummaryResponse createAdmin(@Valid @RequestBody CreateAdminRequest request) {
        return userService.getUser(authService.createAdmin(request));
    }

    @PatchMapping("/{userId}/status")
    public UserSummaryResponse updateStatus(@AuthenticationPrincipal AuthUser admin, @PathVariable int userId,
                                            @Valid @RequestBody UpdateStatusRequest request) {
        return userService.updateStatus(admin.userId(), userId, request.status());
    }
}
