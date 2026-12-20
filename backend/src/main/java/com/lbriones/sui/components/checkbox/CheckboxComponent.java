package com.lbriones.sui.components.checkbox;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class CheckboxComponent implements SduiComponent {
    @Override
    public String getType() { return "CHECKBOX"; }
    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) { errors.add(nodeId + ": properties es obligatorio"); return; }
        if (isBlank(properties.get("name"))) errors.add(nodeId + ": CHECKBOX.name es obligatorio");
        if (isBlank(properties.get("label"))) errors.add(nodeId + ": CHECKBOX.label es obligatorio");
    }
    private boolean isBlank(Object value) { return value == null || String.valueOf(value).isBlank(); }
}
