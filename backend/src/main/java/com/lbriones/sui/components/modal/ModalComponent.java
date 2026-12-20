package com.lbriones.sui.components.modal;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class ModalComponent implements SduiComponent {
    @Override
    public String getType() {
        return "MODAL";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        if (properties.get("title") == null || String.valueOf(properties.get("title")).isBlank()) {
            errors.add(nodeId + ": MODAL.title es obligatorio");
        }
    }
}
