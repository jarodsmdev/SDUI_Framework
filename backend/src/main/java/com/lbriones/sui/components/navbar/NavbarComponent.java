package com.lbriones.sui.components.navbar;

import com.lbriones.sui.core.domain.configuration.UiNode;
import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
public class NavbarComponent implements SduiComponent {
    private static final Set<String> STRING_PROPS = Set.of(
            "brandIcon", "brandTitle", "brandSubtitle", "sectionLabel",
            "breadcrumbRoot", "footerTitle", "footerDescription");
    private static final Set<String> BOOLEAN_PROPS = Set.of("collapsible", "mobileNav", "themeToggle");

    @Override
    public String getType() {
        return "NAVBAR";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        for (String key : STRING_PROPS) {
            Object value = properties.get(key);
            if (value != null && !(value instanceof String)) {
                errors.add(nodeId + ": NAVBAR." + key + " debe ser texto");
            }
        }
        for (String key : BOOLEAN_PROPS) {
            Object value = properties.get(key);
            if (value != null && !(value instanceof Boolean)) {
                errors.add(nodeId + ": NAVBAR." + key + " debe ser booleano");
            }
        }
    }

    @Override
    public void validateChildren(List<UiNode> children, String nodeId, List<String> errors) {
        if (children == null || children.isEmpty()) {
            errors.add(nodeId + ": NAVBAR requiere al menos un hijo NAV_ITEM");
            return;
        }
        for (UiNode child : children) {
            if (child == null || !"NAV_ITEM".equals(child.type())) {
                String type = child == null ? "nulo" : child.type();
                errors.add(nodeId + ": NAVBAR solo acepta hijos NAV_ITEM, recibio '" + type + "'");
            }
        }
    }
}
