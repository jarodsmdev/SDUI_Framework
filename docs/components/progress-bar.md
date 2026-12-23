# PROGRESS_BAR

> Barra de progreso determinada o indeterminada, con porcentaje y variantes de color.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`PROGRESS_BAR` representa el avance de un proceso (carga, completado, estado de una tarea) mediante una barra redondeada. Calcula el porcentaje a partir de `value`/`max`, puede animar los cambios de ancho, mostrarse en sentido inverso (derecha a izquierda) o en modo **indeterminado** (bucle animado) cuando el progreso no se conoce.

Es un componente de presentación: no tiene `FormContext` ni acciones; puede usarse dentro o fuera de un `FORM`.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `value` | number | No | `0` | Valor actual. |
| `max` | number | No | `100` | Valor máximo (debe ser > 0). |
| `direction` | string | No | `LEFT_TO_RIGHT` | Sentido de crecimiento: `LEFT_TO_RIGHT` \| `RIGHT_TO_LEFT`. |
| `size` | string | No | `MEDIUM` | Altura: `SMALL` \| `MEDIUM` \| `LARGE`. |
| `variant` | string | No | `PRIMARY` | Color de la barra: `PRIMARY` \| `SUCCESS` \| `DANGER` \| `WARNING`. |
| `label` | string | No | — | Etiqueta sobre la barra (el porcentaje se alinea a la derecha). |
| `showPercentage` | boolean | No | `true` | Muestra el porcentaje (junto al label o debajo, a la derecha). |
| `animated` | boolean | No | `true` | Transición suave del ancho al cambiar el valor. |
| `indeterminate` | boolean | No | `false` | Modo indeterminado: barra en bucle, ignora `value`/`max` y el porcentaje. |

## Valores aceptados

`variant`:

| Valor | Color |
|---|---|
| `PRIMARY` (default) | Azul. |
| `SUCCESS` | Verde esmeralda. |
| `DANGER` | Rojo. |
| `WARNING` | Ámbar. |

`size`: `SMALL` (fina), `MEDIUM` (default), `LARGE` (gruesa).

El porcentaje se calcula `round(value / max × 100)` y se recorta al rango 0–100; si `max` no es positivo se usa 100.

## Ejemplos

### Básico — 40% con etiqueta

```json
{
  "id": "upload-progress",
  "type": "PROGRESS_BAR",
  "properties": {
    "label": "Carga de archivos",
    "value": 40,
    "max": 100,
    "variant": "PRIMARY",
    "showPercentage": true
  }
}
```

### Completado — verde sin porcentaje

```json
{
  "id": "task-done",
  "type": "PROGRESS_BAR",
  "properties": { "value": 100, "variant": "SUCCESS", "showPercentage": false }
}
```

### Indeterminado — proceso en curso

```json
{
  "id": "sync-running",
  "type": "PROGRESS_BAR",
  "properties": { "indeterminate": true, "size": "SMALL", "label": "Sincronizando…" }
}
```

## Notas

- Expone `role="progressbar"` con `aria-valuenow`/`aria-valuetext` (en indeterminado omite `aria-valuenow`).
- En modo indeterminado se oculta el porcentaje (no hay valor significativo) y la barra usa una animación propia (bucle 1.4 s).
- `direction: RIGHT_TO_LEFT` solo aplica a barras determinadas: el relleno se ancla a la derecha.
- Para barras con reglas de negocio (p. ej. fortaleza de contraseña) usar `INPUT` con `indicator` (ver [input.md](input.md)), que incluye segmentos y lista de condiciones.
