package com.lbriones.sui.components.select;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class SelectComponent implements SduiComponent {
    @Override
    public String getType() {
        return "SELECT";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        if (isBlank(properties.get("name"))) {
            errors.add(nodeId + ": SELECT.name es obligatorio");
        }
        if (isBlank(properties.get("label"))) {
            errors.add(nodeId + ": SELECT.label es obligatorio");
        }
        Object options = properties.get("options");
        Object dataSource = properties.get("dataSource");
        boolean hasOptions = options instanceof List<?> list && !list.isEmpty();
        boolean hasDataSource = dataSource instanceof Map<?, ?> ds && !isBlank(((Map<?, ?>) ds).get("endpoint"));
        if (!hasOptions && !hasDataSource) {
            errors.add(nodeId + ": SELECT.options o properties.dataSource.endpoint es obligatorio");
        }
    }

    private boolean isBlank(Object value) {
        return value == null || String.valueOf(value).isBlank();
    }
}
