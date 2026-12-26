# PAGINATION

> Paginación genérica con primera/anterior/siguiente/última, ventana de páginas, información de registros y selector de tamaño de página.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`PAGINATION` navega entre páginas de resultados de cualquier listado (tabla, lista, etc.). Es un componente **controlado**: no consulta HTTP por sí mismo; comparte el estado de navegación (`page`, `pageSize`, `totalItems`) con el componente que consume los datos mediante el `targetId` declarado (mecanismo de estado compartido del `SduiContext`), o mantiene estado local si no se liga a nadie. La API del backend trabaja con índices **desde 0** (Spring Data); el componente muestra páginas **desde 1** y la conversión ocurre en la integración `TABLE` ↔ API, nunca en esta lógica visual.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `targetId` | string | No | — | Id del `TABLE` con el que comparte estado. Sin él, el componente usa estado local. |
| `currentPage` | int ≥ 1 | No | `1` | Página inicial (fallback/estado local). |
| `totalPages` | int ≥ 0 | No | `0` | Total de páginas (fallback cuando no hay `totalItems`). |
| `totalItems` | int ≥ 0 | No | `0` | Total de registros (fallback/estado local). |
| `pageSize` | int ≥ 1 | No | `10` | Registros por página. |
| `showFirstLast` | boolean | No | `true` | Botones Primera/Última. |
| `showPreviousNext` | boolean | No | `true` | Botones Anterior/Siguiente. |
| `showPageNumbers` | boolean | No | `true` | Números de página. |
| `showResultsInfo` | boolean | No | `true` | Línea "Mostrando X-Y de Z resultados". |
| `pageSizeOptions` | int[] | No | `[]` | Opciones del selector de registros por página (enteros ≥ 1). Si está vacío no se muestra. |
| `disabled` | boolean | No | `false` | Deshabilita todos los controles. |

> El nodo también puede declarar `action` opcional: tras cada cambio de página/tamaño se ejecuta con payload `{ page, pageSize, targetId }` (p. ej. `REFRESH_DATA` o `API`).

## Valores aceptados

**Ventana de páginas** (siempre que existan: primera, anterior, actual, siguiente y última; huecos → `…`):

| Escenario | Representación |
|---|---|
| 20 páginas, actual 11 | `1 … 10 11 12 … 20` |
| 20 páginas, actual 1 | `1 2 … 20` |
| 20 páginas, actual 20 | `1 … 19 20` |
| 5 páginas, actual 3 | `1 2 3 4 5` |
| 2 páginas, actual 1 | `1 2` |
| 1 página | `1` con navegación deshabilitada |
| 0 registros | sin páginas navegables (info: "Mostrando 0 de 0 resultados") |

Reglas: sin números duplicados ni fuera de rango; un hueco de una sola página se muestra como número (no como `…`); los `…` no son interactivos; la actual se resalta (`bg-blue-600`) y lleva `aria-current="page"`; los botones en el extremo se deshabilitan en primera/última página; `disabled` bloquea todo.

**Cálculo**: `totalPages = Math.ceil(totalItems / pageSize)`; si `totalItems = 0` → `0` páginas. En pantallas `< sm` los números se ocultan y se muestra "Página X de Y" (sin desbordamiento horizontal).

## Ejemplos

### Configuración completa

```json
{
  "id": "admin-configs-pagination",
  "type": "PAGINATION",
  "properties": {
    "targetId": "admin-configs-table",
    "currentPage": 11,
    "totalPages": 20,
    "totalItems": 195,
    "pageSize": 10,
    "showFirstLast": true,
    "showPreviousNext": true,
    "showPageNumbers": true,
    "showResultsInfo": true,
    "pageSizeOptions": [10, 20, 50, 100],
    "disabled": false
  }
}
```

### Integración con TABLE (paginación server-side)

```json
{
  "type": "LAYOUT",
  "properties": { "direction": "COLUMN", "gap": "MEDIUM" },
  "children": [
    {
      "id": "users-table",
      "type": "TABLE",
      "properties": { "columns": [{ "key": "id", "label": "ID" }] },
      "dataSource": { "endpoint": "/api/v1/users", "method": "GET" }
    },
    {
      "id": "users-pagination",
      "type": "PAGINATION",
      "properties": { "targetId": "users-table", "pageSizeOptions": [10, 20, 50] }
    }
  ]
}
```

## Notas

- **Binding**: `PAGINATION` escribe `{page, pageSize}` en el contexto con clave `targetId`; el `TABLE` cuyo `id` coincide entra en **modo paginado** (consulta `?page=<p-1>&size=<s>`), publica `totalItems` de vuelta y recarga al cambiar página/tamaño/`refreshKey`. Sin `targetId`, el componente navega con su estado local y sus `properties`.
- **API**: con `page`/`size` los GET (`/users`, `/products`, `/orders`, `/ui/admin/configurations`) devuelven `{ items, totalItems, totalPages, page, pageSize }` (`page` 0-based); **sin parámetros siguen devolviendo el array completo** (compatibilidad). `page` se acota a ≥ 0 y `size` a 1–100 (default 10).
- **Corrección automática**: si el total de páginas baja y la actual queda fuera de rango, se corrige a la última página válida (p. ej. tras eliminar el último registro de una página).
- **Cambio de tamaño de página**: vuelve a la página 1 y (con `targetId`) dispara una nueva consulta.
- **Límite**: `filterable`/`sortable` del `TABLE` siguen siendo client-side y operan sobre la página cargada.
- La lógica de cálculo vive en `frontend/src/components/core/pagination.ts` (pura, testeada con vitest); el componente no hace llamadas HTTP.
