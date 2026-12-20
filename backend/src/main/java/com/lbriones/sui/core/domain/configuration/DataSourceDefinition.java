package com.lbriones.sui.core.domain.configuration;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record DataSourceDefinition(
        String id,
        String endpoint,
        String method
) {
}
