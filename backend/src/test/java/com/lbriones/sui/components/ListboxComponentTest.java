package com.lbriones.sui.components;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.listbox.ListboxComponent;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ListboxComponentTest {

    private final ListboxComponent component = new ListboxComponent();

    private List<String> validate(Map<String, Object> properties) {
        List<String> errors = new ArrayList<>();
        component.validateProps(properties, "n1", errors);
        return errors;
    }

    private Map<String, Object> base() {
        Map<String, Object> props = new HashMap<>();
        props.put("name", "roles");
        props.put("label", "Roles");
        return props;
    }

    @Test
    void aceptaOpcionesEstaticas() {
        Map<String, Object> props = base();
        props.put("options", List.of(Map.of("label", "Admin", "value", "ADMIN")));
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void aceptaDataSourceRemoto() {
        Map<String, Object> props = base();
        props.put("dataSource", Map.of("endpoint", "/api/v1/users", "valueField", "id"));
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void rechazaNameYLlabelAusentes() {
        Map<String, Object> props = new HashMap<>();
        props.put("options", List.of(Map.of("label", "A", "value", "a")));
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("name")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("label")));
    }

    @Test
    void rechazaSinOpcionesNiDataSource() {
        List<String> errors = validate(base());
        assertFalse(errors.isEmpty());
    }

    @Test
    void rechazaMaxInvalidoYMinMayorQueMax() {
        Map<String, Object> props = base();
        props.put("options", List.of(Map.of("label", "A", "value", "a")));
        props.put("max", 0);
        assertFalse(validate(props).isEmpty());

        props.put("max", 2);
        props.put("min", 5);
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("min no puede ser mayor")));
    }

    @Test
    void rechazaDefaultValueQueNoSeaLista() {
        Map<String, Object> props = base();
        props.put("options", List.of(Map.of("label", "A", "value", "a")));
        props.put("defaultValue", "no-lista");
        assertFalse(validate(props).isEmpty());
    }
}
