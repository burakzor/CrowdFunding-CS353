package com.crowdfunding.backend.features.survey.dto.request;

import com.crowdfunding.backend.features.survey.model.QuestionType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;
import java.util.List;

/** Questions are numbered in the order they are sent. */
public record CreateSurveyRequest(
        @NotNull Integer campaignId,
        @NotNull Integer tierNo,
        @NotBlank @Size(max = 100) String title,
        @NotNull @Future OffsetDateTime dueDate,
        @NotNull @Size(min = 1, max = 50) List<@NotNull @Valid Question> questions) {

    public record Question(@NotBlank @Size(max = 1000) String text, @NotNull QuestionType type) {
    }
}
