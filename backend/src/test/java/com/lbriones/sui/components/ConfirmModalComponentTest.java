package com.lbriones.sui.components;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.confirmmodal.ConfirmModalComponent;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ConfirmModalComponentTest {

    private final ConfirmModalComponent component = new ConfirmModalComponent();

    private List<String> validate(Map<String, Object> properties) {
        List<String> errors = new ArrayList<>();
        component.validateProps(properties, "n1", errors);
        return errors;
    }

    @Test
    void rechazaTituloAusente() {
        assertFalse(validate(new HashMap<>()).isEmpty());
    }

    @Test
    void aceptaModoDefaultSinTextoRequerido() {
        Map<String, Object> props = new HashMap<>();
        props.put("title", "Eliminar registro");
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void aceptaRequireTextConRequiredText() {
        Map<String, Object> props = new HashMap<>();
        props.put("title", "Eliminar registro");
        props.put("confirmationMode", "REQUIRE_TEXT");
        props.put("requiredText", "eliminar");
        props.put("inputLabel", "Escribe eliminar");
        props.put("caseSensitive", false);
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void rechazaRequireTextSinRequiredText() {
        Map<String, Object> props = new HashMap<>();
        props.put("title", "Eliminar registro");
        props.put("confirmationMode", "REQUIRE_TEXT");
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("requiredText")));
    }

    @Test
    void rechazaModoDesconocido() {
        Map<String, Object> props = new HashMap<>();
        props.put("title", "Eliminar registro");
        props.put("confirmationMode", "TYPE_WORD");
        assertFalse(validate(props).isEmpty());
    }

    @Test
    void rechazaCaseSensitiveNoBooleano() {
        Map<String, Object> props = new HashMap<>();
        props.put("title", "Eliminar registro");
        props.put("caseSensitive", "si");
        assertFalse(validate(props).isEmpty());
    }
}
