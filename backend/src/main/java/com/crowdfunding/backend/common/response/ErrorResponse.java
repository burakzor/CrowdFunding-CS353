package com.crowdfunding.backend.common.response;

import java.util.List;

public record ErrorResponse(int status, String code, String message, List<FieldError> fieldErrors) {

    public record FieldError(String field, String message) {
    }

    public static ErrorResponse of(int status, String code, String message) {
        return new ErrorResponse(status, code, message, List.of());
    }
}
