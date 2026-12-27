# TABLE

> Listado tabular con columnas, carga de datos por endpoint, filtro client-side, acciones por fila y orden/reorden de columnas opcionales.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`TABLE` consulta un endpoint (`dataSource` del nodo) y renderiza las filas en columnas. Soporta título, filtro de búsqueda en memoria, acciones por fila (como botones en línea o como menú desplegable con `dropdownMenu`), clic en fila (`rowClick`) y se refresca automáticamente cuando cambia el `refreshKey` del contexto (p. ej. tras un `REFRESH_DATA`). Opcionalmente permite **ordenar las filas al clickear una cabecera** (`sortable`) y **reordenar las columnas arrastrándolas** (`columnReorder`); ambas opciones están desactivadas por defecto y solo se activan con `true` en el JSON.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `columns` | array | **Sí** | — | Columnas: `[{ "key": "...", "label": "..." }]`. |
| `title` | string | No | — | Encabezado de la tabla. |
| `rowActions` | array | No | — | Acciones por fila (botones o ítems de menú). |
| `dropdownMenu` | boolean | No | `false` | Renderiza `rowActions` como menú desplegable por fila (en vez de botones en línea). |
| `filterable` | boolean | No | `false` | Muestra campo de filtro client-side (busca en todas las columnas de la fila). |
| `sortable` | boolean | No | `false` | Activa el orden de filas al clickear las cabeceras (asc → desc → sin orden). |
| `columnReorder` | boolean | No | `false` | Activa el reorden de columnas arrastrando las cabeceras. |
| `rowClick` | object | No | — | Acción ejecutada al hacer clic en cualquier celda de la fila. |

> Los datos **no** van en `properties`: se declaran en el nodo como `"dataSource": { "endpoint": "/api/v1/users", "method": "GET" }`.

## Valores aceptados

`columns[]`: `{ "key": string, "label": string }` — `key` es el nombre del campo del JSON devuelto por el endpoint.

`rowActions[]` / ítems del menú:

| Campo | Tipo | Descripción |
|---|---|---|
| `label` | string | **Obligatorio** (salvo en separadores). |
| `icon` | string | Clase FA opcional. |
| `variant` | string | `danger` \| `primary` \| otro (estilo neutro). |
| `feedback` | string | No | Feedback de clic (`both` \| `press` \| `ripple` \| `pulse` \| `none`) — ver [BUTTON](button.md#valores-aceptados). |
| `action` | object | Acción a ejecutar con la fila como payload. |
| `separator` | boolean | `{"separator": true}` dibuja una línea separadora (no requiere `label`). |

`rowClick`: misma forma que `action` (p. ej. `{ "type": "OPEN_MODAL", "targetId": "..." }`).

## Ejemplos

### Básico

```json
{
  "id": "users-table",
  "type": "TABLE",
  "properties": {
    "title": "Usuarios registrados",
    "columns": [
      { "key": "id", "label": "ID" },
      { "key": "email", "label": "Correo" },
      { "key": "role", "label": "Rol" }
    ]
  },
  "dataSource": { "endpoint": "/api/v1/users", "method": "GET" }
}
```

### Completo — filtro, menú por fila y separador

```json
{
  "id": "users-table",
  "type": "TABLE",
  "properties": {
    "title": "Usuarios registrados",
    "columns": [
      { "key": "id", "label": "ID" },
      { "key": "firstName", "label": "Nombre" },
      { "key": "email", "label": "Correo" },
      { "key": "active", "label": "Activo" }
    ],
    "filterable": true,
    "dropdownMenu": true,
    "rowActions": [
      { "label": "Editar", "icon": "fa-solid fa-pen", "variant": "secondary", "action": { "type": "OPEN_MODAL", "targetId": "users-create-modal" } },
      { "separator": true },
      { "label": "Eliminar", "icon": "fa-solid fa-trash", "variant": "danger", "action": { "type": "OPEN_MODAL", "targetId": "users-delete-modal" } }
    ],
    "rowClick": { "type": "OPEN_MODAL", "targetId": "users-create-modal" }
  },
  "dataSource": { "endpoint": "/api/v1/users", "method": "GET" }
}
```

### Orden por cabecera y reorden de columnas

```json
{
  "id": "users-table",
  "type": "TABLE",
  "properties": {
    "title": "Usuarios registrados",
    "columns": [
      { "key": "id", "label": "ID" },
      { "key": "firstName", "label": "Nombre" },
      { "key": "email", "label": "Correo" }
    ],
    "filterable": true,
    "sortable": true,
    "columnReorder": true
  },
  "dataSource": { "endpoint": "/api/v1/users", "method": "GET" }
}
```

## Notas

- **Carga**: `GET` al `endpoint` del `dataSource`; si falla muestra "No se pudo cargar la información."; si no hay `endpoint` no carga filas.
- **Filtro** (`filterable`): client-side sobre todos los valores de la fila; muestra "X de Y registro(s)" y botón `×` para limpiar.
- **Orden** (`sortable`): client-side sobre las filas ya cargadas (y después del filtro); clic en la cabecera cicla **asc → desc → sin orden**; números se ordenan numéricamente, textos con `localeCompare` (`es`, `numeric`), booleanos `false` antes que `true` y `null`/`undefined` **siempre al final**; el indicador usa `fa-sort` / `fa-sort-up` / `fa-sort-down` y la cabecera expone `aria-sort`.
- **Reorden** (`columnReorder`): HTML5 drag & drop nativo (sin librerías); el orden es **solo visual y por sesión** (se reinicia al recargar o si cambian las `columns` del JSON); la columna de acciones no se mueve; al arrastrar la cabecera se resalta el destino en azul.
- **Formato**: cadenas > 80 caracteres se truncan con `title`; los booleanos se muestran con ícono verde (`fa-circle-check`) o rojo (`fa-circle-xmark`); las **fechas y horas** ISO (`2026-12-26`, `2026-12-26T15:30:00`, con `Z`/offset) se muestran con el **formato del sistema/navegador** vía `Intl.DateTimeFormat` (`dateStyle: medium` y, si incluye hora, `timeStyle: short` en la zona horaria local) usando `datetime.ts` — el filtro de búsqueda también busca sobre el texto formateado.
- **`rowClick`** no se dispara al clicar la celda de acciones (para no duplicar la acción del menú/botón).
- El menú (`dropdownMenu`) se posiciona con `fixed` respecto al viewport (no lo recorta el `overflow` de la tabla), se voltea si no cabe abajo y cierra con click fuera, scroll o resize.
- Tras una acción `REFRESH_DATA` la tabla recarga sola (cambio de `refreshKey`).
