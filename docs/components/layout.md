# LAYOUT

> Contenedor genérico para agrupar componentes en fila o columna con espaciado, alineación y justificación.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`LAYOUT` agrupa dos o más componentes hermanos dentro de un flexbox configurable: dirección (fila/columna), espaciado, alineación cruzada, justificación, salto de línea y apilado en móvil. Permite construir grupos como "Guardar / Cancelar" alineados a la derecha, campos en paralelo o barras de acciones sin duplicar clases en cada vista.

Es un contenedor puro: renderiza sus `children` tal cual (sin envolverlos en divs extra), por lo que el `gap` se aplica entre los componentes reales.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `direction` | string | No | `ROW` | Eje principal: `ROW` \| `COLUMN`. |
| `gap` | string | No | `MEDIUM` | Espaciado entre hijos: `NONE` \| `SMALL` \| `MEDIUM` \| `LARGE` \| `XLARGE`. |
| `align` | string | No | `ROW`: `CENTER` / `COLUMN`: stretch | Alineación cruzada: `START` \| `CENTER` \| `END` \| `STRETCH` \| `BASELINE`. |
| `justify` | string | No | `START` | Distribución en el eje principal: `START` \| `CENTER` \| `END` \| `BETWEEN` \| `AROUND`. |
| `wrap` | boolean | No | `false` | Permite salto de línea cuando los hijos no caben. |
| `stackOnMobile` | boolean | No | `false` | En `ROW`: apila en columna en pantallas pequeñas (`flex-col sm:flex-row`). |

## Valores aceptados

`gap`:

| Valor | Espaciado |
|---|---|
| `NONE` | `gap-0` |
| `SMALL` | `gap-2` |
| `MEDIUM` (default) | `gap-4` |
| `LARGE` | `gap-6` |
| `XLARGE` | `gap-8` |

`align` / `justify`: solo los valores de la tabla; el backend rechaza cualquier otro. Fuera de `ROW`/`COLUMN` se asume `ROW`.

## Ejemplos

### Botones alineados a la derecha

```json
{
  "id": "form-actions",
  "type": "LAYOUT",
  "properties": { "direction": "ROW", "gap": "SMALL", "justify": "END" },
  "children": [
    { "id": "btn-cancel", "type": "BUTTON", "properties": { "label": "Cancelar", "variant": "secondary" } },
    { "id": "btn-save", "type": "BUTTON", "properties": { "label": "Guardar", "variant": "primary" } }
  ]
}
```

### Dos campos en paralelo (apilados en móvil)

```json
{
  "id": "name-row",
  "type": "LAYOUT",
  "properties": { "direction": "ROW", "gap": "MEDIUM", "align": "END", "stackOnMobile": true },
  "children": [
    { "id": "firstName", "type": "INPUT", "properties": { "name": "firstName", "label": "Nombre" } },
    { "id": "lastName", "type": "INPUT", "properties": { "name": "lastName", "label": "Apellido" } }
  ]
}
```

### Columna con separación amplia

```json
{
  "id": "sidebar-group",
  "type": "LAYOUT",
  "properties": { "direction": "COLUMN", "gap": "LARGE" },
  "children": [
    { "id": "title", "type": "TEXT", "properties": { "text": "Resumen", "variant": "h3" } },
    { "id": "progress", "type": "PROGRESS_BAR", "properties": { "value": 70 } }
  ]
}
```

## Notas

- Dentro de un `FORM`, `LAYOUT` ocupa el ancho completo de la grilla (`md:col-span-2`), por lo que sus hijos se distribuyen dentro del contenedor, no en celdas independientes de la grilla.
- `justify`/`align` usan valores semánticos del framework; nunca se aceptan clases Tailwind arbitrarias desde el JSON.
- `stackOnMobile` solo tiene efecto con `direction: ROW`; en `COLUMN` la apilado vertical ya es el comportamiento natural.
- No valida cantidad mínima de hijos en backend (la validación de propiedades no ve el árbol); el renderer muestra el contenedor aunque esté vacío.
