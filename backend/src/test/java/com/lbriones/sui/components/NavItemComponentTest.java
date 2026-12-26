package com.lbriones.sui.components;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.navitem.NavItemComponent;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class NavItemComponentTest {

    private final NavItemComponent component = new NavItemComponent();

    private List<String> validate(Map<String, Object> properties) {
        List<String> errors = new ArrayList<>();
        component.validateProps(properties, "n1", errors);
        return errors;
    }

    @Test
    void aceptaNavItemCompleto() {
        Map<String, Object> props = new HashMap<>();
        props.put("label", "Usuarios");
        props.put("icon", "fa-solid fa-users");
        props.put("targetViewId", "users-page");
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void rechazaPropiedadesAusentes() {
        List<String> errors = validate(new HashMap<>());
        assertTrue(errors.stream().anyMatch(e -> e.contains("label es obligatorio")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("icon es obligatorio")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("targetViewId es obligatorio")));
    }

    @Test
    void rechazaPropertiesNulas() {
        List<String> errors = validate(null);
        assertTrue(errors.size() == 1);
        assertTrue(errors.get(0).contains("properties es obligatorio"));
    }

    @Test
    void rechazaValoresEnBlanco() {
        Map<String, Object> props = new HashMap<>();
        props.put("label", "   ");
        props.put("icon", "fa-solid fa-users");
        props.put("targetViewId", "users-page");
        assertTrue(validate(props).stream().anyMatch(e -> e.contains("label es obligatorio")));
    }
}
