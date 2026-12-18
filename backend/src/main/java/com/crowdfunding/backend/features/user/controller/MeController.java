package com.crowdfunding.backend.features.user.controller;

import com.crowdfunding.backend.features.user.dto.request.UpdateAddressRequest;
import com.crowdfunding.backend.features.user.dto.request.UpdateBioRequest;
import com.crowdfunding.backend.features.user.dto.request.UpdateProfileRequest;
import com.crowdfunding.backend.features.user.dto.response.MeResponse;
import com.crowdfunding.backend.features.user.service.UserService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
public class MeController {

    private final UserService userService;

    public MeController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public MeResponse getMe(@AuthenticationPrincipal AuthUser user) {
        return userService.getMe(user.userId());
    }

    @PutMapping("/profile")
    public MeResponse updateProfile(@AuthenticationPrincipal AuthUser user,
                                    @Valid @RequestBody UpdateProfileRequest request) {
        return userService.updateProfile(user.userId(), request);
    }

    @PutMapping("/address")
    public MeResponse updateAddress(@AuthenticationPrincipal AuthUser user,
                                    @Valid @RequestBody UpdateAddressRequest request) {
        return userService.updateAddress(user.userId(), request);
    }

    @PutMapping("/bio")
    public MeResponse updateBio(@AuthenticationPrincipal AuthUser user,
                                @Valid @RequestBody UpdateBioRequest request) {
        return userService.updateBio(user.userId(), request);
    }
}
