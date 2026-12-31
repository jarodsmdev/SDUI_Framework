package com.lbriones.sui.core.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CloneUiConfigurationRequest(
        @NotBlank(message = "targetViewId es obligatorio")
        @Pattern(regexp = "[a-zA-Z0-9_-]+", message = "targetViewId solo puede contener letras, numeros, guiones y guion bajo")
        String targetViewId
) {
}
