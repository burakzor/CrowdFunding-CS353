package com.crowdfunding.backend.features.pledge.dto.response;

import java.util.List;

/** One entry per line of the pledge checklist. message explains the failure and is null when passed. */
public record PledgeCheckResponse(boolean valid, List<Check> checks) {

    public record Check(String code, boolean passed, String message) {
    }
}
