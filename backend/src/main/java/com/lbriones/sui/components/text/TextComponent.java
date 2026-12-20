package com.lbriones.sui.components.text;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class TextComponent implements SduiComponent {
    @Override
    public String getType() {
        return "TEXT";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        Object text = properties.get("text");
        Object content = properties.get("content");
        if ((text == null || String.valueOf(text).isBlank()) && (content == null || String.valueOf(content).isBlank())) {
            errors.add(nodeId + ": TEXT.text es obligatorio");
        }
    }
}
