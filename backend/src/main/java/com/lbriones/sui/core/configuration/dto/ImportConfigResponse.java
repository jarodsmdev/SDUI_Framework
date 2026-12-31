package com.lbriones.sui.core.configuration.dto;

public record ImportConfigResponse(
        boolean valid,
        String message,
        String viewId,
        String module,
        String errorMessage
) {
}
