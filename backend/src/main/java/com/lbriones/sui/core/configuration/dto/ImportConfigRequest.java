package com.lbriones.sui.core.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

public record ImportConfigRequest(
        @NotBlank(message = "module es obligatorio")
        String module,

        @NotEmpty(message = "fileContent es obligatorio")
        String fileContent
) {
}
