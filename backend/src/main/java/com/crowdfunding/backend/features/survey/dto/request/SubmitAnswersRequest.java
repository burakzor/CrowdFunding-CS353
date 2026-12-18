package com.crowdfunding.backend.features.survey.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record SubmitAnswersRequest(@NotEmpty List<@NotNull @Valid Answer> answers) {

    public record Answer(@NotNull Integer questionNo, @NotBlank @Size(max = 5000) String answer) {
    }
}
