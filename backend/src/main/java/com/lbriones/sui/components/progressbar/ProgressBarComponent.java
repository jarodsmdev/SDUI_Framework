package com.lbriones.sui.components.progressbar;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class ProgressBarComponent implements SduiComponent {
    private static final List<String> DIRECTIONS = List.of("LEFT_TO_RIGHT", "RIGHT_TO_LEFT");
    private static final List<String> SIZES = List.of("SMALL", "MEDIUM", "LARGE");
    private static final List<String> VARIANTS = List.of("PRIMARY", "SUCCESS", "DANGER", "WARNING");

    @Override
    public String getType() {
        return "PROGRESS_BAR";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        validateNumber(properties.get("value"), "value", nodeId, errors, false);
        validateNumber(properties.get("max"), "max", nodeId, errors, true);
        validateEnum(properties.get("direction"), DIRECTIONS, "direction", nodeId, errors);
        validateEnum(properties.get("size"), SIZES, "size", nodeId, errors);
        validateEnum(properties.get("variant"), VARIANTS, "variant", nodeId, errors);
        validateBoolean(properties.get("showPercentage"), "showPercentage", nodeId, errors);
        validateBoolean(properties.get("animated"), "animated", nodeId, errors);
        validateBoolean(properties.get("indeterminate"), "indeterminate", nodeId, errors);
    }

    private void validateNumber(Object value, String field, String nodeId, List<String> errors, boolean mustBePositive) {
        if (value == null) {
            return;
        }
        if (!(value instanceof Number number) || (mustBePositive && number.doubleValue() <= 0)) {
            errors.add(nodeId + ": PROGRESS_BAR." + field + (mustBePositive ? " debe ser un número mayor que 0" : " debe ser un número"));
        }
    }

    private void validateEnum(Object value, List<String> allowed, String field, String nodeId, List<String> errors) {
        if (value == null) {
            return;
        }
        String v = String.valueOf(value);
        if (!allowed.contains(v)) {
            errors.add(nodeId + ": PROGRESS_BAR." + field + " inválido (" + String.join("|", allowed) + ")");
        }
    }

    private void validateBoolean(Object value, String field, String nodeId, List<String> errors) {
        if (value != null && !(value instanceof Boolean)) {
            errors.add(nodeId + ": PROGRESS_BAR." + field + " debe ser booleano");
        }
    }
}
