package com.lbriones.sui.components.textarea;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class TextareaComponent implements SduiComponent {
    @Override
    public String getType() {
        return "TEXTAREA";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        if (isBlank(properties.get("name"))) errors.add(nodeId + ": TEXTAREA.name es obligatorio");
        if (isBlank(properties.get("label"))) errors.add(nodeId + ": TEXTAREA.label es obligatorio");
        Object json = properties.get("json");
        if (json != null && !(json instanceof Boolean)) {
            errors.add(nodeId + ": TEXTAREA.json debe ser booleano");
        }
        Object rows = properties.get("rows");
        if (rows != null && !(rows instanceof Number)) {
            errors.add(nodeId + ": TEXTAREA.rows debe ser numerico");
        }
    }

    private boolean isBlank(Object value) {
        return value == null || String.valueOf(value).isBlank();
    }
}
