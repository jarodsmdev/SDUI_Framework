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
        Object mode = properties.get("confirmationMode");
        if (mode != null) {
            String modeValue = String.valueOf(mode);
            if (!modeValue.equals("DEFAULT") && !modeValue.equals("REQUIRE_TEXT")) {
                errors.add(nodeId + ": CONFIRM_MODAL.confirmationMode debe ser DEFAULT|REQUIRE_TEXT");
            }
            if (modeValue.equals("REQUIRE_TEXT")) {
                Object requiredText = properties.get("requiredText");
                if (requiredText == null || String.valueOf(requiredText).isBlank()) {
                    errors.add(nodeId + ": CONFIRM_MODAL.requiredText es obligatorio cuando confirmationMode es REQUIRE_TEXT");
                }
            }
        }
        Object caseSensitive = properties.get("caseSensitive");
        if (caseSensitive != null && !(caseSensitive instanceof Boolean)) {
            errors.add(nodeId + ": CONFIRM_MODAL.caseSensitive debe ser booleano");
        }
    }
}
