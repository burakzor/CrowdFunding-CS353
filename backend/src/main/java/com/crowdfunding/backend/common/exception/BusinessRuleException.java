package com.crowdfunding.backend.common.exception;

import org.springframework.http.HttpStatus;

/** A well-formed request that breaks a rule of the platform, e.g. pledging to a sold-out tier. */
public class BusinessRuleException extends ApiException {

    public BusinessRuleException(String code, String message) {
        super(HttpStatus.UNPROCESSABLE_CONTENT, code, message);
    }
}
