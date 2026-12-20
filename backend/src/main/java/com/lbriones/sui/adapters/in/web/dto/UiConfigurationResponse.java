package com.lbriones.sui.adapters.in.web.dto;

import java.time.LocalDateTime;

public record UiConfigurationResponse(
        Long id,
        String viewId,
        String module,
        String schemaVersion,
        Integer configurationVersion,
        String status,
        String source,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        String configuration
) {
}
