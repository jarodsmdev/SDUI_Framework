package com.lbriones.sui.components;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.input.InputComponent;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class InputComponentTest {

    private final InputComponent component = new InputComponent();

    private List<String> validate(Map<String, Object> properties) {
        List<String> errors = new ArrayList<>();
        component.validateProps(properties, "n1", errors);
        return errors;
    }

    private Map<String, Object> base() {
        Map<String, Object> props = new HashMap<>();
        props.put("name", "password");
        props.put("label", "Contraseña");
        return props;
    }

    private Map<String, Object> rule(String pattern) {
        return Map.of("label", "Regla", "pattern", pattern);
    }

    @Test
    void aceptaSinIndicador() {
        assertTrue(validate(base()).isEmpty());
    }

    @Test
    void aceptaIndicadorValido() {
        Map<String, Object> props = base();
        props.put("indicator", Map.of(
                "type", "RULE_PROGRESS",
                "rules", List.of(rule("[a-z]"), rule("[A-Z]")),
                "showProgressBar", true,
                "showPercentage", true,
                "showRules", true,
                "segments", 4,
                "requireAllRules", true));
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void rechazaIndicadorSinReglas() {
        Map<String, Object> props = base();
        props.put("indicator", Map.of("type", "RULE_PROGRESS", "rules", List.of()));
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("rules")));
    }

    @Test
    void rechazaIndicadorQueNoSeaObjeto() {
        Map<String, Object> props = base();
        props.put("indicator", "no-objeto");
        assertFalse(validate(props).isEmpty());
    }

    @Test
    void rechazaTipoDeIndicadorDesconocido() {
        Map<String, Object> props = base();
        props.put("indicator", Map.of("type", "OTRO", "rules", List.of(rule("a"))));
        assertFalse(validate(props).isEmpty());
    }

    @Test
    void rechazaPatronInvalidoOLargo() {
        Map<String, Object> props = base();
        props.put("indicator", Map.of("type", "RULE_PROGRESS", "rules", List.of(rule("(["))));
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("expresión regular")));

        Map<String, Object> longProps = base();
        longProps.put("indicator", Map.of(
                "type", "RULE_PROGRESS",
                "rules", List.of(Map.of("label", "Larga", "pattern", "a".repeat(201)))));
        assertTrue(validate(longProps).stream().anyMatch(e -> e.contains("caracteres")));
    }
}
