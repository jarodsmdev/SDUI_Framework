package com.lbriones.sui.components.navitem;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class NavItemComponent implements SduiComponent {
    @Override
    public String getType() {
        return "NAV_ITEM";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        if (isBlank(properties.get("label"))) {
            errors.add(nodeId + ": NAV_ITEM.label es obligatorio");
        }
        if (isBlank(properties.get("icon"))) {
            errors.add(nodeId + ": NAV_ITEM.icon es obligatorio");
        }
        if (isBlank(properties.get("targetViewId"))) {
            errors.add(nodeId + ": NAV_ITEM.targetViewId es obligatorio");
        }
    }

    private boolean isBlank(Object value) {
        return value == null || String.valueOf(value).isBlank();
    }
}
