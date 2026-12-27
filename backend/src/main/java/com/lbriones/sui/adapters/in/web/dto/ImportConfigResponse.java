package com.lbriones.sui.adapters.in.web.dto;

public record ImportConfigResponse(
        boolean valid,
        String message,
        String viewId,
        String module,
        String errorMessage
) {
}
