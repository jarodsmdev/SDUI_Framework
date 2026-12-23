package com.lbriones.sui.components;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.layout.LayoutComponent;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class LayoutComponentTest {

    private final LayoutComponent component = new LayoutComponent();

    private List<String> validate(Map<String, Object> properties) {
        List<String> errors = new ArrayList<>();
        component.validateProps(properties, "n1", errors);
        return errors;
    }

    @Test
    void aceptaPropiedadesVacias() {
        assertTrue(validate(new HashMap<>()).isEmpty());
    }

    @Test
    void aceptaConfiguracionValida() {
        Map<String, Object> props = new HashMap<>();
        props.put("direction", "ROW");
        props.put("gap", "MEDIUM");
        props.put("align", "CENTER");
        props.put("justify", "END");
        props.put("wrap", true);
        props.put("stackOnMobile", true);
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void rechazaEnumsInvalidos() {
        Map<String, Object> props = new HashMap<>();
        props.put("direction", "DIAGONAL");
        props.put("gap", "ENORME");
        props.put("align", "MIDDLE");
        props.put("justify", "SPREAD");
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("direction")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("gap")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("align")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("justify")));
    }

    @Test
    void rechazaBooleanosNoBooleanos() {
        Map<String, Object> props = new HashMap<>();
        props.put("wrap", "si");
        props.put("stackOnMobile", 1);
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("wrap")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("stackOnMobile")));
    }
}
