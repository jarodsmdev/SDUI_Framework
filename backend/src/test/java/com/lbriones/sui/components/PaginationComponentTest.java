package com.lbriones.sui.components;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.lbriones.sui.components.pagination.PaginationComponent;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class PaginationComponentTest {

    private final PaginationComponent component = new PaginationComponent();

    private List<String> validate(Map<String, Object> properties) {
        List<String> errors = new ArrayList<>();
        component.validateProps(properties, "n1", errors);
        return errors;
    }

    @Test
    void aceptaConfiguracionCompleta() {
        Map<String, Object> props = new HashMap<>();
        props.put("targetId", "users-table");
        props.put("currentPage", 11);
        props.put("totalPages", 20);
        props.put("totalItems", 195);
        props.put("pageSize", 10);
        props.put("showFirstLast", true);
        props.put("showPreviousNext", true);
        props.put("showPageNumbers", true);
        props.put("showResultsInfo", true);
        props.put("pageSizeOptions", List.of(10, 20, 50, 100));
        props.put("disabled", false);
        assertTrue(validate(props).isEmpty());
    }

    @Test
    void aceptaPropertiesVacias() {
        assertTrue(validate(new HashMap<>()).isEmpty());
    }

    @Test
    void aceptaTargetIdNuloOPresente() {
        Map<String, Object> conTarget = new HashMap<>();
        conTarget.put("targetId", "admin-configs-table");
        assertTrue(validate(conTarget).isEmpty());

        Map<String, Object> targetVacio = new HashMap<>();
        targetVacio.put("targetId", "   ");
        assertTrue(validate(targetVacio).stream().anyMatch(e -> e.contains("PAGINATION.targetId debe ser texto")));
    }

    @Test
    void rechazaCurrentPageMenorQueUno() {
        Map<String, Object> props = new HashMap<>();
        props.put("currentPage", 0);
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("PAGINATION.currentPage debe ser un número entero mayor o igual a 1")));
    }

    @Test
    void rechazaPageSizeCero() {
        Map<String, Object> props = new HashMap<>();
        props.put("pageSize", 0);
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("PAGINATION.pageSize debe ser un número entero mayor o igual a 1")));
    }

    @Test
    void rechazaValoresNoEnterosYNegativos() {
        Map<String, Object> props = new HashMap<>();
        props.put("currentPage", 1.5);
        props.put("totalItems", -1);
        props.put("totalPages", "20");
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("PAGINATION.currentPage debe ser un número entero")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("PAGINATION.totalItems debe ser un número entero mayor o igual a 0")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("PAGINATION.totalPages debe ser un número entero")));
    }

    @Test
    void rechazaBooleanosInvalidos() {
        Map<String, Object> props = new HashMap<>();
        props.put("showPageNumbers", "si");
        props.put("disabled", 1);
        List<String> errors = validate(props);
        assertTrue(errors.stream().anyMatch(e -> e.contains("PAGINATION.showPageNumbers debe ser booleano")));
        assertTrue(errors.stream().anyMatch(e -> e.contains("PAGINATION.disabled debe ser booleano")));
    }

    @Test
    void rechazaPageSizeOptionsInvalidas() {
        Map<String, Object> vacia = new HashMap<>();
        vacia.put("pageSizeOptions", List.of());
        assertTrue(validate(vacia).stream().anyMatch(e -> e.contains("PAGINATION.pageSizeOptions debe ser una lista no vacía de enteros")));

        Map<String, Object> texto = new HashMap<>();
        texto.put("pageSizeOptions", List.of("10"));
        assertTrue(validate(texto).stream().anyMatch(e -> e.contains("PAGINATION.pageSizeOptions debe contener enteros mayores o iguales a 1")));

        Map<String, Object> cero = new HashMap<>();
        cero.put("pageSizeOptions", List.of(10, 0));
        assertTrue(validate(cero).stream().anyMatch(e -> e.contains("PAGINATION.pageSizeOptions debe contener enteros mayores o iguales a 1")));
    }
}
