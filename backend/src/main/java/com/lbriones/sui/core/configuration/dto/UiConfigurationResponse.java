package com.lbriones.sui.core.configuration.dto;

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
