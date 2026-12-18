package com.crowdfunding.backend.features.wallet.controller;

import com.crowdfunding.backend.features.wallet.dto.request.DepositRequest;
import com.crowdfunding.backend.features.wallet.dto.response.WalletHoldResponse;
import com.crowdfunding.backend.features.wallet.dto.response.WalletResponse;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/wallet")
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    @GetMapping
    public WalletResponse getWallet(@AuthenticationPrincipal AuthUser user) {
        return walletService.getWallet(user.userId());
    }

    @PostMapping("/deposits")
    public WalletResponse deposit(@AuthenticationPrincipal AuthUser user,
                                  @Valid @RequestBody DepositRequest request) {
        return walletService.deposit(user.userId(), request.amount());
    }

    @GetMapping("/holds")
    public List<WalletHoldResponse> getActiveHolds(@AuthenticationPrincipal AuthUser user) {
        return walletService.getActiveHolds(user.userId());
    }
}
