package com.lbriones.sui.core.domain.configuration;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ViewConfiguration(
        String viewId,
        String title,
        String schemaVersion,
        Integer configurationVersion,
        UiNode layout
) {
}
