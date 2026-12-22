# CHECKBOX

> Casilla booleana; con `variant: "switch"` se convierte en un interruptor con estado e icono configurables desde el JSON.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`CHECKBOX` representa un valor booleano (`true`/`false`) dentro de un `FORM`. Tiene dos modos:

- **Modo casilla (default)**: clásico checkbox con etiqueta al lado.
- **Modo switch** (`variant: "switch"`): interruptor dentro de una tarjeta, con textos de estado (`onLabel`/`offLabel`) e icono (`icon`) **declarados en el JSON** — el componente no tiene texto ni iconos quemados: si no se declaran, solo se muestra el interruptor.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `name` | string | **Sí** | — | Clave booleana en el formulario. |
| `label` | string | **Sí** | — | Etiqueta visible. |
| `defaultValue` | boolean | No | `false` | Valor inicial. |
| `variant` | string | No | (casilla) | `"switch"` activa el modo interruptor. |
| `onLabel` | string | No | — | Texto de estado cuando está **encendido** (solo switch). |
| `offLabel` | string | No | — | Texto de estado cuando está **apagado** (solo switch). |
| `icon` | string | No | — | Clase FA a la derecha del switch (solo switch), p. ej. `fa-solid fa-code`. |

## Valores aceptados

- `variant`: `switch` (cualquier otro valor o ausente = casilla clásica).
- `onLabel` / `offLabel`: cadenas libres; el texto mostrado es el del estado actual (`onLabel` si está encendido, `offLabel` si apagado). Sin declarar → sin texto.
- `icon`: clase FA completa; sin declarar → sin icono.

## Ejemplos

### Básico — casilla

```json
{
  "id": "active",
  "type": "CHECKBOX",
  "properties": { "name": "active", "label": "Usuario activo", "defaultValue": true }
}
```

### Switch con textos e icono configurables

```json
{
  "id": "formatJson",
  "type": "CHECKBOX",
  "properties": {
    "name": "formatJson",
    "label": "Mostrar JSON",
    "variant": "switch",
    "defaultValue": true,
    "onLabel": "FORMATTED",
    "offLabel": "RAW",
    "icon": "fa-solid fa-code"
  }
}
```

### Switch sin texto (solo interruptor)

```json
{
  "id": "notifications",
  "type": "CHECKBOX",
  "properties": { "name": "notifications", "label": "Notificaciones", "variant": "switch" }
}
```

## Notas

- El backend solo exige `name` y `label`; el resto de propiedades son libres (validación estructural a cargo del JSON Schema y del frontend).
- Dentro de un `FORM`, el switch ocupa una **columna simple** (útil para alinear a la derecha de otro campo); el resto de los `CHECKBOX` (casilla) mantienen ancho completo.
- `formatToggle` de un `TEXTAREA` apunta al `name` de un `CHECKBOX` switch hermano (p. ej. `formatJson`).
