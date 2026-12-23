package com.lbriones.sui.core.application;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.layout.LayoutComponent;
import com.lbriones.sui.components.listbox.ListboxComponent;
import com.lbriones.sui.core.domain.configuration.UiNode;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import com.lbriones.sui.core.domain.validation.ValidationException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ConfigurationValidationServiceTest {

    private final ConfigurationValidationService service = new ConfigurationValidationService(
            new ComponentRegistry(List.of(new ListboxComponent(), new LayoutComponent())));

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
}
