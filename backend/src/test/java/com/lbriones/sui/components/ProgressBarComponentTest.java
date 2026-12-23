package com.lbriones.sui.components;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.progressbar.ProgressBarComponent;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ProgressBarComponentTest {

    private final ProgressBarComponent component = new ProgressBarComponent();

    private List<String> validate(Map<String, Object> properties) {
        List<String> errors = new ArrayList<>();
        component.validateProps(properties, "n1", errors);
        return errors;
    }

    @Test
    void aceptaPropiedadesOpcionalesVacias() {
        assertTrue(validate(new HashMap<>()).isEmpty());
    }

    @Test
    void aceptaConfiguracionCompletaValida() {
        Map<String, Object> props = new HashMap<>();
        props.put("value", 40);
        props.put("max", 100);
        props.put("direction", "RIGHT_TO_LEFT");
        props.put("size", "LARGE");
        props.put("variant", "SUCCESS");
        props.put("showPercentage", true);
        props.put("animated", false);
        props.put("indeterminate", false);
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void rechazaEnumsInvalidos() {
        Map<String, Object> props = new HashMap<>();
        props.put("direction", "UP_DOWN");
        props.put("size", "HUGE");
        props.put("variant", "PURPLE");
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("direction")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("size")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("variant")));
    }

    @Test
    void rechazaMaxNoPositivoYValueNoNumerico() {
        Map<String, Object> props = new HashMap<>();
        props.put("max", 0);
        assertFalse(validate(props).isEmpty());

        props.clear();
        props.put("value", "cuarenta");
        assertFalse(validate(props).isEmpty());
    }

    @Test
    void rechazaBooleanosQueNoSeanBooleanos() {
        Map<String, Object> props = new HashMap<>();
        props.put("showPercentage", "si");
        assertFalse(validate(props).isEmpty());
    }
}
