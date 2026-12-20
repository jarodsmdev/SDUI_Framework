package com.lbriones.sui.components.confirmmodal;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class ConfirmModalComponent implements SduiComponent {
    @Override
    public String getType() {
        return "CONFIRM_MODAL";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        if (properties.get("title") == null || String.valueOf(properties.get("title")).isBlank()) {
            errors.add(nodeId + ": CONFIRM_MODAL.title es obligatorio");
        }
    }
}
