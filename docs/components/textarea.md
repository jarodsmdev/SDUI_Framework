# TEXTAREA

> Campo multilinea con modo JSON: validación en vivo, numeración de líneas, búsqueda y reformateo.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`TEXTAREA` captura texto de varias líneas. Con `json: true` se convierte en un **editor JSON**: valida en cada cambio (sintaxis + esquema Zod), muestra errores marcados en el gutter con la línea exacta, ofrece widget de búsqueda flotante (`↑`/`↓`, contador `i/n`, `Esc` para cerrar) y una barra de estado con la posición `Ln/Col` del cursor. En modo lectura (`readOnly`) toma el valor de la fila activa (modal de vista) y puede mostrar un switch para alternar entre JSON formateado y comprimido.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `name` | string | **Sí** | — | Clave del valor en el formulario. |
| `label` | string | **Sí** | — | Etiqueta visible. |
| `rows` | number | No | — | Altura en líneas visibles. |
| `placeholder` | string | No | — | Marcador de posición. |
| `required` | boolean | No | `false` | Obligatorio (bloquea el submit). |
| `readOnly` | boolean | No | `false` | Solo lectura (fuera de un `FORM` toma `activeRow`). |
| `json` | boolean | No | `false` | Activa el modo JSON (validación + numeración + búsqueda). |
| `jsonSchema` | string | No | `view` | Esquema Zod: `"view"` valida contra `viewConfigurationSchema`. |
| `filePick` | boolean | No | `false` | Muestra el botón **Cargar archivo** que lee un `.json` desde disco y lo escribe en el campo (solo dentro de un `FORM`, no `readOnly`). |
| `formatToggle` | string | No | — | Nombre de campo booleano del formulario que reformatea el valor (pretty/minified) al cambiar su switch. |
| `defaultValue` | string | No | `""` | Valor inicial. |
| `onLabel` | string | No | — | Texto del switch "Mostrar JSON" en estado **activado** (solo `readOnly` + `json`). |
| `offLabel` | string | No | — | Texto del switch en estado **desactivado**. |

## Valores aceptados

- `jsonSchema`: `"view"` (default) — valida con Zod `viewConfigurationSchema`; cualquier otro valor omite la validación de esquema (solo sintaxis `JSON.parse`).
- `onLabel` / `offLabel`: cadenas libres (p. ej. `FORMATTED` / `RAW`); si no se declaran, el switch no muestra texto.

## Ejemplos

### Básico — comentario

```json
{
  "id": "notes",
  "type": "TEXTAREA",
  "properties": { "name": "notes", "label": "Notas", "rows": 4, "placeholder": "Detalle adicional..." }
}
```

### Editor JSON en formulario (con reformateo por switch)

```json
{
  "id": "configuration",
  "type": "TEXTAREA",
  "properties": { "name": "configuration", "label": "Configuración JSON", "rows": 20, "json": true, "jsonSchema": "view", "formatToggle": "formatJson" }
}
```

> El switch que dispara `formatToggle` es un nodo hermano `CHECKBOX` con `variant: "switch"` y el **mismo nombre** (`formatJson`).

### Solo lectura con switch de formato (modal de vista)

```json
{
  "id": "admin-config-view-text",
  "type": "TEXTAREA",
  "properties": { "name": "configuration", "label": "Configuración JSON", "rows": 20, "readOnly": true, "json": true, "onLabel": "FORMATTED", "offLabel": "RAW" }
}
```

### Importación de configuración (carga de archivo)

```json
{
  "id": "import-file-content",
  "type": "TEXTAREA",
  "properties": { "name": "fileContent", "label": "Configuración JSON", "rows": 16, "json": true, "jsonSchema": "view", "filePick": true, "required": true }
}
```

> Con `filePick: true` aparece un botón **Cargar archivo** junto a la búsqueda: abre un selector de `.json`, carga su contenido en el campo (formateado si `json: true`) y ejecuta la validación normal.

## Notas

- Fuera de un `FORM` + `readOnly`: el valor proviene de `activeRow` (la fila seleccionada en la tabla); dentro de un `FORM` se comporta como un campo normal.
- El error de validación aparece en tres lugares: ícono `×` en el mensaje, línea marcada en el gutter y barra de estado con `Ln/Col`.
- El `FORM` reformatea los `TEXTAREA` con `formatToggle` al precargar (según el valor inicial del switch) y, con `applyLabel`, al pulsar **Aplicar**.
- Fondos correctos en modo claro/oscuro en todas sus variantes (normal, error, solo lectura).
