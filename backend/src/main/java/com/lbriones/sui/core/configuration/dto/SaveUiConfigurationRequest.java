package com.lbriones.sui.core.configuration.dto;

import jakarta.validation.constraints.NotBlank;

public record SaveUiConfigurationRequest(
        @NotBlank(message = "module es obligatorio")
        String module,

        @NotBlank(message = "configuration es obligatoria")
        String configuration
) {
}
