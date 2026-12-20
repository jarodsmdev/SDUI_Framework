package com.lbriones.sui.components.dropdown;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class DropdownComponent implements SduiComponent {
    @Override
    public String getType() {
        return "DROPDOWN";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        Object items = properties.get("items");
        if (!(items instanceof List<?> list) || list.isEmpty()) {
            errors.add(nodeId + ": DROPDOWN.items debe ser una lista no vacia");
            return;
        }
        for (int i = 0; i < list.size(); i++) {
            Object item = list.get(i);
            if (!(item instanceof Map<?, ?> map)) {
                errors.add(nodeId + ": DROPDOWN.items[" + i + "] debe ser un objeto");
                continue;
            }
            if (Boolean.TRUE.equals(map.get("separator"))) {
                continue;
            }
            if (map.get("label") == null || String.valueOf(map.get("label")).isBlank()) {
                errors.add(nodeId + ": DROPDOWN.items[" + i + "].label es obligatorio");
            }
        }
    }
}
