# LISTBOX

> Selector múltiple tipo lista: casillas por opción, búsqueda opcional y límites de selección.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`LISTBOX` permite elegir **varios valores** de un conjunto mostrándolos como lista visible (a diferencia de `SELECT` con `multiple`, que usa el desplegable nativo con Ctrl+clic). Cada opción se alterna con un clic; las seleccionadas muestran casilla marcada y resaltado. Soporta opciones **estáticas** (`options`) o **remotas** (`dataSource.endpoint`), como `SELECT`.

Útil para permisos, etiquetas, categorías y cualquier selección múltiple con UX controlada: contador de selección, límite máximo/mínimo, búsqueda y limpieza.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `name` | string | **Sí** | — | Clave del valor en el formulario (array de strings). |
| `label` | string | **Sí** | — | Etiqueta visible. |
| `options` | array | **Sí*** | — | Opciones estáticas: `[{ "label": "...", "value": "..." }]`. |
| `dataSource` | object | **Sí*** | — | Fuente remota (mismos campos que `SELECT`: `endpoint`, `valueField`, `labelTemplate`/`labelField`). |
| `required` | boolean | No | `false` | Obligatorio: bloquea el submit si la lista está vacía. |
| `disabled` | boolean | No | `false` | Deshabilita búsqueda, opciones y limpiar. |
| `searchable` | boolean | No | `false` | Muestra campo de búsqueda que filtra las opciones por etiqueta. |
| `clearable` | boolean | No | `true` | Muestra el botón **Limpiar** cuando hay selección. |
| `max` | number | No | — | Máximo de opciones seleccionables (las demás quedan inactivas). |
| `min` | number | No | — | Mínimo de opciones: se valida en el envío del formulario. |
| `defaultValue` | string[] | No | `[]` | Valores iniciales. |
| `placeholder` | string | No | `Buscar opciones…` | Marcador del campo de búsqueda. |
| `emptyMessage` | string | No | `No hay opciones disponibles.` | Mensaje cuando (filtrando) no hay opciones. |
| `helpText` | string | No | — | Texto de ayuda bajo el control (no se muestra si hay error). |

> \* El backend exige **`options` no vacío o `dataSource.endpoint`**, igual que `SELECT`.

## Valores aceptados

- `max` / `min`: números ≥ 1 (el backend rechaza `max < 1` o `min > max`).
- El valor del campo es siempre un **array de strings**; el `FORM` lo envía como array (con la misma coerción numérica que `SELECT multiple`).
- `dataSource`: idéntico a `SELECT` (ver [select.md](select.md)).

## Ejemplos

### Básico — permisos con límite

```json
{
  "id": "permissions",
  "type": "LISTBOX",
  "properties": {
    "name": "permissions",
    "label": "Permisos",
    "required": true,
    "searchable": true,
    "max": 3,
    "options": [
      { "label": "Leer", "value": "READ" },
      { "label": "Escribir", "value": "WRITE" },
      { "label": "Eliminar", "value": "DELETE" },
      { "label": "Administrar", "value": "ADMIN" }
    ]
  }
}
```

### Remoto — productos con mínimo y ayuda

```json
{
  "id": "productIds",
  "type": "LISTBOX",
  "properties": {
    "name": "productIds",
    "label": "Productos",
    "required": true,
    "searchable": true,
    "min": 2,
    "helpText": "Selecciona al menos dos productos para continuar.",
    "dataSource": { "endpoint": "/api/v1/products", "valueField": "id", "labelField": "name" }
  }
}
```

## Notas

- Debe vivir dentro de un `FORM` (usa `FormContext`); fuera de él el valor no se gestiona.
- El contador (`X de Y seleccionados · máx. N`) y el botón **Limpiar** quedan debajo del control; los errores (`required`, `min`, `max`) se muestran bajo el control con ícono.
- Al alcanzar `max`, las opciones no seleccionadas quedan atenuadas e inactivas (con aviso al pasar el cursor).
- Si el endpoint remoto falla, se muestra un mensaje de error en lugar de la lista; la búsqueda solo filtra el lado cliente.
- La accesibilidad usa `role="listbox"` / `role="option"` con `aria-multiselectable`; cada opción es un botón enfocable (Tab + Enter/Espacio).
