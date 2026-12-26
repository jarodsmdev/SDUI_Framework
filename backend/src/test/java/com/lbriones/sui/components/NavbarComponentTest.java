package com.lbriones.sui.components;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.navbar.NavbarComponent;
import com.lbriones.sui.core.domain.configuration.UiNode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class NavbarComponentTest {

    private final NavbarComponent component = new NavbarComponent();

    private List<String> validateProps(Map<String, Object> properties) {
        List<String> errors = new ArrayList<>();
        component.validateProps(properties, "n1", errors);
        return errors;
    }

    private List<String> validateChildren(List<UiNode> children) {
        List<String> errors = new ArrayList<>();
        component.validateChildren(children, "n1", errors);
        return errors;
    }

    private UiNode navItem(String id) {
        return new UiNode(id, "NAV_ITEM",
                Map.of("label", "Usuarios", "icon", "fa-solid fa-users", "targetViewId", "users-page"),
                null, null, null);
    }

    @Test
    void aceptaPropiedadesValidas() {
        Map<String, Object> props = new HashMap<>();
        props.put("brandTitle", "SDUI Platform");
        props.put("collapsible", true);
        props.put("themeToggle", false);
        assertTrue(validateProps(props).isEmpty());
    }

    @Test
    void aceptaPropertiesNulasComoErrorUnico() {
        List<String> errors = validateProps(null);
        assertTrue(errors.size() == 1);
        assertTrue(errors.get(0).contains("properties es obligatorio"));
    }

    @Test
    void rechazaStringIncorrectoYBooleanoIncorrecto() {
        Map<String, Object> props = new HashMap<>();
        props.put("brandTitle", 42);
        props.put("mobileNav", "si");
        List<String> errors = validateProps(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("brandTitle debe ser texto")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("mobileNav debe ser booleano")));
    }

    @Test
    void aceptaHijosNavItem() {
        assertTrue(validateChildren(List.of(navItem("a"), navItem("b"))).isEmpty());
    }

    @Test
    void rechazaSinHijos() {
        assertTrue(validateChildren(null).size() == 1);
        assertTrue(validateChildren(List.of()).size() == 1);
    }

    @Test
    void rechazaHijoQueNoSeaNavItem() {
        UiNode wrong = new UiNode("x", "BUTTON", Map.of("label", "Ir"), null, null, null);
        List<String> errors = validateChildren(List.of(navItem("a"), wrong));
        assertFalse(errors.isEmpty());
        assertTrue(errors.get(0).contains("solo acepta hijos NAV_ITEM"));
        assertTrue(errors.get(0).contains("BUTTON"));
    }
}
