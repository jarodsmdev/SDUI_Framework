package com.lbriones.sui.components.pagination;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
public class PaginationComponent implements SduiComponent {
    private static final Set<String> BOOLEAN_PROPS = Set.of(
            "showFirstLast", "showPreviousNext", "showPageNumbers", "showResultsInfo", "disabled");
    private static final Set<String> POSITIVE_INT_PROPS = Set.of("pageSize");
    private static final Set<String> NON_NEGATIVE_INT_PROPS = Set.of("totalPages", "totalItems");

    @Override
    public String getType() {
        return "PAGINATION";
    }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) {
            errors.add(nodeId + ": properties es obligatorio");
            return;
        }
        validateInteger(properties.get("currentPage"), "currentPage", nodeId, errors, 1);
        for (String key : NON_NEGATIVE_INT_PROPS) {
            validateInteger(properties.get(key), key, nodeId, errors, 0);
        }
        for (String key : POSITIVE_INT_PROPS) {
            validateInteger(properties.get(key), key, nodeId, errors, 1);
        }
        for (String key : BOOLEAN_PROPS) {
            Object value = properties.get(key);
            if (value != null && !(value instanceof Boolean)) {
                errors.add(nodeId + ": PAGINATION." + key + " debe ser booleano");
            }
        }
        Object targetId = properties.get("targetId");
        if (targetId != null && (!(targetId instanceof String) || String.valueOf(targetId).isBlank())) {
            errors.add(nodeId + ": PAGINATION.targetId debe ser texto");
        }
        validatePageSizeOptions(properties.get("pageSizeOptions"), nodeId, errors);
    }

    private void validateInteger(Object value, String field, String nodeId, List<String> errors, int min) {
        if (value == null) {
            return;
        }
        if (!(value instanceof Number number) || number.doubleValue() != Math.floor(number.doubleValue())) {
            errors.add(nodeId + ": PAGINATION." + field + " debe ser un número entero");
            return;
        }
        if (number.doubleValue() < min) {
            errors.add(nodeId + ": PAGINATION." + field + " debe ser un número entero mayor o igual a " + min);
        }
    }

    private void validatePageSizeOptions(Object value, String nodeId, List<String> errors) {
        if (value == null) {
            return;
        }
        if (!(value instanceof List<?> options) || options.isEmpty()) {
            errors.add(nodeId + ": PAGINATION.pageSizeOptions debe ser una lista no vacía de enteros");
            return;
        }
        for (Object option : options) {
            if (!(option instanceof Number number)
                    || number.doubleValue() != Math.floor(number.doubleValue())
                    || number.doubleValue() < 1) {
                errors.add(nodeId + ": PAGINATION.pageSizeOptions debe contener enteros mayores o iguales a 1");
                return;
            }
        }
    }
}
