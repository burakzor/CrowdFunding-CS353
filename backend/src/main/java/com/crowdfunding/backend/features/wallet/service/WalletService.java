package com.crowdfunding.backend.features.wallet.service;

import com.crowdfunding.backend.features.wallet.repository.WalletRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/*
 * Minimal on purpose: only createWallet exists so that registration
 * (features/user) can create a wallet without writing the Wallet table itself.
 * The rest of the wallet feature is added when that feature is built.
 */
@Service
public class WalletService {

    private final WalletRepository walletRepository;

    public WalletService(WalletRepository walletRepository) {
        this.walletRepository = walletRepository;
    }

    // Joins the caller's transaction, so a failed registration creates no wallet.
    @Transactional
    public void createWallet(int memberId) {
        walletRepository.insertWallet(memberId);
    }
}
