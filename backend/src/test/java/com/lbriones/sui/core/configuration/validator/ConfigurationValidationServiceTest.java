package com.lbriones.sui.core.configuration.validator;

import com.lbriones.sui.core.component.ComponentRegistry;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.layout.LayoutComponent;
import com.lbriones.sui.components.listbox.ListboxComponent;
import com.lbriones.sui.components.navbar.NavbarComponent;
import com.lbriones.sui.components.navitem.NavItemComponent;
import com.lbriones.sui.core.domain.configuration.UiNode;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import com.lbriones.sui.core.domain.validation.ValidationException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ConfigurationValidationServiceTest {

    private final ConfigurationValidationService service = new ConfigurationValidationService(
            new ComponentRegistry(List.of(new ListboxComponent(), new LayoutComponent(),
                    new NavbarComponent(), new NavItemComponent())));

    private ViewConfiguration config(UiNode layout) {
        return new ViewConfiguration("test-view", null, "1.0", 1, layout);
    }

    @Test
    void superficieErroresDelComponenteComoValidationException() {
        UiNode invalidListbox = new UiNode("lb", "LISTBOX", Map.of(), null, null, null);
        UiNode layout = new UiNode("root", "LAYOUT", Map.of(), List.of(invalidListbox), null, null);

        ValidationException ex = assertThrows(ValidationException.class, () -> service.validate(config(layout)));
        assertTrue(ex.getErrors().stream().anyMatch(e -> e.contains("LISTBOX.name")));
        assertTrue(ex.getErrors().stream().anyMatch(e -> e.contains("LISTBOX.label")));
    }

    @Test
    void rechazaTipoNoRegistrado() {
        UiNode unknown = new UiNode("x", "COMPONENTE_FANTASMA", Map.of(), null, null, null);
        UiNode layout = new UiNode("root", "LAYOUT", Map.of(), List.of(unknown), null, null);

        ValidationException ex = assertThrows(ValidationException.class, () -> service.validate(config(layout)));
        assertTrue(ex.getErrors().stream().anyMatch(e -> e.contains("no registrado")));
    }

    @Test
    void aceptaConfiguracionValida() {
        UiNode validListbox = new UiNode(
                "lb", "LISTBOX",
                Map.of("name", "roles", "label", "Roles", "options", List.of(Map.of("label", "A", "value", "a"))),
                null, null, null);
        UiNode layout = new UiNode("root", "LAYOUT", Map.of(), List.of(validListbox), null, null);

        assertDoesNotThrow(() -> service.validate(config(layout)));
    }

    @Test
    void rechazaIdsDuplicados() {
        UiNode a = new UiNode("dup", "LAYOUT", Map.of(), null, null, null);
        UiNode b = new UiNode("dup", "LAYOUT", Map.of(), null, null, null);
        UiNode layout = new UiNode("root", "LAYOUT", Map.of(), List.of(a, b), null, null);

        ValidationException ex = assertThrows(ValidationException.class, () -> service.validate(config(layout)));
        assertTrue(ex.getErrors().stream().anyMatch(e -> e.contains("duplicado")));
    }

    private UiNode navItem(String id) {
        return new UiNode(id, "NAV_ITEM",
                Map.of("label", "Usuarios", "icon", "fa-solid fa-users", "targetViewId", "users-page"),
                null, null, null);
    }

    @Test
    void aceptaNavbarConHijosNavItem() {
        UiNode layout = new UiNode("app-navbar", "NAVBAR",
                Map.of("brandTitle", "SDUI Platform", "collapsible", true),
                List.of(navItem("nav-users")), null, null);

        assertDoesNotThrow(() -> service.validate(config(layout)));
    }

    @Test
    void rechazaNavbarConHijoNoNavItem() {
        UiNode wrong = new UiNode("x", "BUTTON", Map.of("label", "Ir"), null, null, null);
        UiNode layout = new UiNode("app-navbar", "NAVBAR", Map.of(), List.of(navItem("nav-a"), wrong), null, null);

        ValidationException ex = assertThrows(ValidationException.class, () -> service.validate(config(layout)));
        assertTrue(ex.getErrors().stream().anyMatch(e -> e.contains("solo acepta hijos NAV_ITEM")));
    }

    @Test
    void rechazaNavbarSinHijos() {
        UiNode layout = new UiNode("app-navbar", "NAVBAR", Map.of(), List.of(), null, null);

        ValidationException ex = assertThrows(ValidationException.class, () -> service.validate(config(layout)));
        assertTrue(ex.getErrors().stream().anyMatch(e -> e.contains("al menos un hijo NAV_ITEM")));
    }
}
