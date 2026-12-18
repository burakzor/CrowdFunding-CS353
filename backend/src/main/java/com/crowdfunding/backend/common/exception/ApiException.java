package com.crowdfunding.backend.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Base of the errors a service throws on purpose. The code is a short
 * machine-readable reason (e.g. TIER_SOLD_OUT) that the frontend can switch on.
 */
public abstract class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String code;

    protected ApiException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }
}
