package com.lbriones.sui.components;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.table.TableComponent;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class TableComponentTest {

    private final TableComponent component = new TableComponent();

    private List<String> validate(Map<String, Object> properties) {
        List<String> errors = new ArrayList<>();
        component.validateProps(properties, "n1", errors);
        return errors;
    }

    private Map<String, Object> base() {
        Map<String, Object> props = new HashMap<>();
        props.put("columns", List.of(Map.of("key", "id", "label", "ID")));
        return props;
    }

    @Test
    void aceptaTablaBasicaYFlagsBooleanos() {
        Map<String, Object> props = base();
        props.put("sortable", true);
        props.put("columnReorder", false);
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void aceptaSinLosFlags() {
        assertTrue(validate(base()).isEmpty());
    }

    @Test
    void rechazaFlagsQueNoSeanBooleanos() {
        Map<String, Object> props = base();
        props.put("sortable", "si");
        props.put("columnReorder", 1);
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("TABLE.sortable debe ser booleano")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("TABLE.columnReorder debe ser booleano")));
    }

    @Test
    void rechazaSinColumns() {
        List<String> errors = validate(new HashMap<>());
        assertTrue(errors.stream().anyMatch(e -> e.contains("TABLE.columns es obligatorio")));
    }
}
