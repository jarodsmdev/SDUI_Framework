package com.lbriones.sui.core.domain.configuration;

import java.time.LocalDateTime;

public record UiConfigurationRecord(
        Long id,
        String viewId,
        String module,
        String schemaVersion,
        Integer configurationVersion,
        String configuration,
        String status,
        String source,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
