package com.lbriones.sui.core.domain.configuration;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record UiNode(
        String id,
        String type,
        Map<String, Object> properties,
        List<UiNode> children,
        ActionDefinition action,
        DataSourceDefinition dataSource
) {
}
