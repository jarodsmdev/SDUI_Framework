# CONFIRM_MODAL

> Diálogo de confirmación (estilo "¿estás seguro?") que ejecuta una acción al confirmar.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`CONFIRM_MODAL` protege acciones destructivas o importantes: muestra título, descripción e icono, y dos botones (**Confirmar** / **Cancelar**). Al confirmar ejecuta su `action` (p. ej. `API DELETE /{id}` con la fila activa); al cancelar solo cierra. Puede contener hijos arbitrarios con `FormContext` (p. ej. un `INPUT` para pedir confirmación textual).

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `title` | string | **Sí** | — | Título del diálogo. |
| `description` | string | No | — | Instrucción entre el título y los botones. |
| `icon` | string | No | — | Clase FA (junto al título, centrados). |
| `confirmLabel` | string | No | `Confirmar` | Texto del botón de confirmación. |
| `cancelLabel` | string | No | `Cancelar` | Texto del botón de cancelar. |
| `variant` | string | No | `danger` | Estilo del botón de confirmación. |
| `feedback` | string | No | `both` | Feedback de clic de Confirmar/Cancelar/X (`both` \| `press` \| `ripple` \| `none`). |

> La acción va en el nodo: `"action": { "type": "API", "endpoint": "/api/v1/users/{id}", "method": "DELETE" }`.

## Valores aceptados

`variant`:

| Valor | Resultado |
|---|---|
| `danger` (default) | Botón de confirmación rojo (borrar/eliminar). |
| `primary` | Botón de confirmación azul (acción constructiva). |

`icon`: clase FA completa, p. ej. `fa-solid fa-trash`.

## Ejemplos

### Básico — eliminar registro

```json
{
  "id": "users-delete-modal",
  "type": "CONFIRM_MODAL",
  "properties": {
    "title": "Eliminar usuario",
    "icon": "fa-solid fa-trash",
    "description": "Esta acción no se puede deshacer. Confirma para eliminar el registro seleccionado.",
    "confirmLabel": "Eliminar",
    "cancelLabel": "Cancelar",
    "variant": "danger"
  },
  "action": { "type": "API", "operationId": "users.delete", "endpoint": "/api/v1/users/{id}", "method": "DELETE" }
}
```

### Abrirlo desde la fila de una tabla

```json
{
  "label": "Eliminar",
  "icon": "fa-solid fa-trash",
  "variant": "danger",
  "action": { "type": "OPEN_MODAL", "targetId": "users-delete-modal" }
}
```

## Notas

- **Sin cierre por backdrop ni `Esc`**: solo Cancelar/X — evita confirmaciones accidentales.
- `endpoint` con `{id}` se resuelve con la **fila activa** (la fila sobre la que se disparó la acción).
- El encabezado muestra icono + título centrados; la descripción queda **entre las dos líneas** (debajo del separador del título y encima de los botones).
- `children` arbitrarios (INPUT/CHECKBOX/TEXT/BUTTON) comparten `FormContext`; el botón de confirmación aparece solo si hay `action`.
- Tras el éxito: toast (con `successMessage` o genérico) + `REFRESH_DATA`/cierre según la configuración de la vista.
