package com.lbriones.sui.core.domain.configuration;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ActionDefinition(
        String type,
        String operationId,
        String endpoint,
        String method,
        String targetViewId,
        String targetId,
        Map<String, Object> payload,
        String confirm,
        String successMessage
) {
}
