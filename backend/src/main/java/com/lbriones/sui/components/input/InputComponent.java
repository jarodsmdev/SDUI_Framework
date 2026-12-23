package com.lbriones.sui.components.input;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import java.util.regex.PatternSyntaxException;
import org.springframework.stereotype.Component;

@Component
public class InputComponent implements SduiComponent {
    private static final String INDICATOR_TYPE = "RULE_PROGRESS";
    private static final int MAX_PATTERN_LENGTH = 200;

    @Override
    public String getType() { return "INPUT"; }

    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) { errors.add(nodeId + ": properties es obligatorio"); return; }
        if (isBlank(properties.get("name"))) errors.add(nodeId + ": INPUT.name es obligatorio");
        if (isBlank(properties.get("label"))) errors.add(nodeId + ": INPUT.label es obligatorio");
        validateIndicator(properties.get("indicator"), nodeId, errors);
    }

    private void validateIndicator(Object indicator, String nodeId, List<String> errors) {
        if (indicator == null) return;
        if (!(indicator instanceof Map<?, ?> ind)) {
            errors.add(nodeId + ": INPUT.indicator debe ser un objeto");
            return;
        }
        Object type = ind.get("type");
        if (type != null && !INDICATOR_TYPE.equals(String.valueOf(type))) {
            errors.add(nodeId + ": INPUT.indicator.type debe ser " + INDICATOR_TYPE);
            return;
        }
        Object rules = ind.get("rules");
        if (!(rules instanceof List<?> ruleList) || ruleList.isEmpty()) {
            errors.add(nodeId + ": INPUT.indicator.rules es obligatorio y no puede estar vacío");
            return;
        }
        for (Object rule : ruleList) {
            if (!(rule instanceof Map<?, ?> ruleMap)) {
                errors.add(nodeId + ": INPUT.indicator.rules debe contener objetos");
                continue;
            }
            Object pattern = ruleMap.get("pattern");
            if (pattern == null || String.valueOf(pattern).isBlank()) {
                errors.add(nodeId + ": INPUT.indicator.rules[].pattern es obligatorio");
                continue;
            }
            String patternValue = String.valueOf(pattern);
            if (patternValue.length() > MAX_PATTERN_LENGTH) {
                errors.add(nodeId + ": INPUT.indicator.rules[].pattern supera " + MAX_PATTERN_LENGTH + " caracteres");
                continue;
            }
            try {
                Pattern.compile(patternValue);
            } catch (PatternSyntaxException e) {
                errors.add(nodeId + ": INPUT.indicator.rules[].pattern no es una expresión regular válida");
            }
        }
        Object requireAllRules = ind.get("requireAllRules");
        if (requireAllRules != null && !(requireAllRules instanceof Boolean)) {
            errors.add(nodeId + ": INPUT.indicator.requireAllRules debe ser booleano");
        }
    }

    private boolean isBlank(Object value) { return value == null || String.valueOf(value).isBlank(); }
}
