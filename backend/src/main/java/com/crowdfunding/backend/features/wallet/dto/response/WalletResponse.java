package com.crowdfunding.backend.features.wallet.dto.response;

import java.math.BigDecimal;

public record WalletResponse(int walletId, BigDecimal balance, BigDecimal heldBalance, BigDecimal totalBalance) {
}
