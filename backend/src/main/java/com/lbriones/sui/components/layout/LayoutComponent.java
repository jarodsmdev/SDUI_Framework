package com.lbriones.sui.components.layout;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class LayoutComponent implements SduiComponent {
    private static final List<String> DIRECTIONS = List.of("ROW", "COLUMN");
    private static final List<String> GAPS = List.of("NONE", "SMALL", "MEDIUM", "LARGE", "XLARGE");
    private static final List<String> ALIGNS = List.of("START", "CENTER", "END", "STRETCH", "BASELINE");
    private static final List<String> JUSTIFIES = List.of("START", "CENTER", "END", "BETWEEN", "AROUND");

    @Override
    public String getType() {
        return "LAYOUT";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        validateEnum(properties.get("direction"), DIRECTIONS, "direction", nodeId, errors);
        validateEnum(properties.get("gap"), GAPS, "gap", nodeId, errors);
        validateEnum(properties.get("align"), ALIGNS, "align", nodeId, errors);
        validateEnum(properties.get("justify"), JUSTIFIES, "justify", nodeId, errors);
        validateBoolean(properties.get("wrap"), "wrap", nodeId, errors);
        validateBoolean(properties.get("stackOnMobile"), "stackOnMobile", nodeId, errors);
    }

    private void validateEnum(Object value, List<String> allowed, String field, String nodeId, List<String> errors) {
        if (value == null) {
            return;
        }
        String v = String.valueOf(value);
        if (!allowed.contains(v)) {
            errors.add(nodeId + ": LAYOUT." + field + " inválido (" + String.join("|", allowed) + ")");
        }
    }

    private void validateBoolean(Object value, String field, String nodeId, List<String> errors) {
        if (value != null && !(value instanceof Boolean)) {
            errors.add(nodeId + ": LAYOUT." + field + " debe ser booleano");
        }
    }
}
