package com.lbriones.sui.adapters.in.web.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

public record ImportConfigRequest(
        @NotBlank(message = "module es obligatorio")
        String module,

        @NotEmpty(message = "fileContent es obligatorio")
        String fileContent
) {
}
