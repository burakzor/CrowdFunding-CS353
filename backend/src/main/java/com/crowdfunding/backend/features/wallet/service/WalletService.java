package com.crowdfunding.backend.features.wallet.service;

import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.wallet.dto.response.WalletHoldResponse;
import com.crowdfunding.backend.features.wallet.dto.response.WalletResponse;
import com.crowdfunding.backend.features.wallet.model.Wallet;
import com.crowdfunding.backend.features.wallet.model.WalletHold;
import com.crowdfunding.backend.features.wallet.repository.WalletRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The only writer of the Wallet table. The methods that move pledge money are
 * MANDATORY: they are one step of a larger change, so they refuse to run
 * outside the caller's transaction.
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

    @Transactional(readOnly = true)
    public WalletResponse getWallet(int memberId) {
        return walletRepository.findByMember(memberId)
                .map(WalletService::toResponse)
                .orElseThrow(WalletService::walletNotFound);
    }

    @Transactional
    public WalletResponse deposit(int memberId, BigDecimal amount) {
        var deposited = walletRepository.deposit(memberId, amount);
        if (deposited.isPresent()) {
            return toResponse(deposited.get());
        }
        if (walletRepository.findByMember(memberId).isEmpty()) {
            throw walletNotFound();
        }
        throw new BusinessRuleException("WALLET_BALANCE_LIMIT_EXCEEDED",
                "A deposit cannot bring the total balance including holds above 9,999,999,999.99");
    }

    @Transactional(readOnly = true)
    public List<WalletHoldResponse> getActiveHolds(int memberId) {
        return walletRepository.findActiveHolds(memberId).stream()
                .map(WalletService::toResponse)
                .toList();
    }

    /** P2 step 3: reserves the amount of a new pledge. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void hold(int memberId, BigDecimal amount) {
        if (walletRepository.hold(memberId, amount) == 0) {
            throw new BusinessRuleException("INSUFFICIENT_BALANCE", "Your wallet balance does not cover this pledge");
        }
    }

    /**
     * DL3 step 3: takes the held money of the campaign's backers. Call it while
     * the pledges are still HELD. Returns how many wallets changed.
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public int captureHolds(int campaignId) {
        return walletRepository.captureHolds(campaignId);
    }

    /**
     * DL4 step 2: gives the held money back to the campaign's backers. Call it
     * while the pledges are still HELD. Returns how many wallets changed.
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public int releaseHolds(int campaignId) {
        return walletRepository.releaseHolds(campaignId);
    }

    /** DL3 step 4: pays the creator the recorded payout minus the platform fee. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void payCreator(int campaignId) {
        if (walletRepository.payCreator(campaignId) == 0) {
            throw new IllegalStateException("No payout or creator wallet for campaign " + campaignId);
        }
    }

    /**
     * DL3 step 5: credits each referrer with a share of the pledges they referred.
     * Call it while the pledges are still HELD and the referrals CONFIRMED.
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public int creditReferrers(int campaignId, BigDecimal referralRate) {
        return walletRepository.creditReferrers(campaignId, referralRate);
    }

    private static WalletResponse toResponse(Wallet w) {
        return new WalletResponse(w.walletId(), w.balance(), w.heldBalance(), w.totalBalance());
    }

    private static WalletHoldResponse toResponse(WalletHold h) {
        return new WalletHoldResponse(h.campaignId(), h.campaignTitle(), h.deadline(),
                h.daysLeft(), h.amount(), h.pledgeDate());
    }

    private static NotFoundException walletNotFound() {
        return new NotFoundException("WALLET_NOT_FOUND", "Wallet not found");
    }
}
