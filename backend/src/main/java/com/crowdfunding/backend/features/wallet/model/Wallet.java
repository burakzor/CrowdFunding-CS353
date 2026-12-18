package com.crowdfunding.backend.features.wallet.model;

import java.math.BigDecimal;

/** A row of W1. balance can be spent; heldBalance is reserved for pledges. */
public record Wallet(int walletId, BigDecimal balance, BigDecimal heldBalance, BigDecimal totalBalance) {
}
