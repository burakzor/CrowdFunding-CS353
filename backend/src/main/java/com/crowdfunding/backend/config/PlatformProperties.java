package com.crowdfunding.backend.config;

import java.math.BigDecimal;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Values under "app." in application.properties. */
@ConfigurationProperties(prefix = "app")
public record PlatformProperties(
        BigDecimal platformFeeRate,
        BigDecimal referralRate,
        String frontendUrl) {
}
