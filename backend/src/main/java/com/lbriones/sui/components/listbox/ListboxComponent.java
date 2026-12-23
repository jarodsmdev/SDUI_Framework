package com.lbriones.sui.components.listbox;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class ListboxComponent implements SduiComponent {
    @Override
    public String getType() {
        return "LISTBOX";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        if (isBlank(properties.get("name"))) {
            errors.add(nodeId + ": LISTBOX.name es obligatorio");
        }
        if (isBlank(properties.get("label"))) {
            errors.add(nodeId + ": LISTBOX.label es obligatorio");
        }
        Object options = properties.get("options");
        Object dataSource = properties.get("dataSource");
        boolean hasOptions = options instanceof List<?> list && !list.isEmpty();
        boolean hasDataSource = dataSource instanceof Map<?, ?> ds && !isBlank(((Map<?, ?>) ds).get("endpoint"));
        if (!hasOptions && !hasDataSource) {
            errors.add(nodeId + ": LISTBOX.options o properties.dataSource.endpoint es obligatorio");
        }
        Object max = properties.get("max");
        Object min = properties.get("min");
        Double maxNumber = asPositiveNumber(max);
        if (max != null && maxNumber == null) {
            errors.add(nodeId + ": LISTBOX.max debe ser un número mayor o igual a 1");
        }
        Double minNumber = asPositiveNumber(min);
        if (min != null && (minNumber == null || minNumber < 1)) {
            errors.add(nodeId + ": LISTBOX.min debe ser un número mayor o igual a 1");
        }
        if (maxNumber != null && minNumber != null && minNumber > maxNumber) {
            errors.add(nodeId + ": LISTBOX.min no puede ser mayor que LISTBOX.max");
        }
        Object defaultValue = properties.get("defaultValue");
        if (defaultValue != null && !(defaultValue instanceof List<?>)) {
            errors.add(nodeId + ": LISTBOX.defaultValue debe ser una lista de valores");
        }
    }

    private Double asPositiveNumber(Object value) {
        if (value instanceof Number number) {
            double d = number.doubleValue();
            return d >= 1 ? d : null;
        }
        return null;
    }

    private boolean isBlank(Object value) {
        return value == null || String.valueOf(value).isBlank();
    }
}
