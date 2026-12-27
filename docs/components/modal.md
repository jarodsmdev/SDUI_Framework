# MODAL

> Diálogo overlay con título, descripción e icono; contiene hijos arbitrarios (normalmente un `FORM`).

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`MODAL` es una ventana superpuesta que se abre con una acción `OPEN_MODAL` (`targetId` = id del modal) y se cierra con `CLOSE_MODAL` (botón X, Cancelar o `Esc`). Se usa para altas/ediciones: dentro declara un `FORM` con sus campos. En edición puede mostrar un título distinto (`editTitle`) cuando hay fila activa.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `title` | string | **Sí** | — | Título al crear (sin fila activa). |
| `editTitle` | string | No | `title` | Título alternativo en modo edición (con fila activa). |
| `description` | string | No | — | Texto secundario bajo el título. |
| `icon` | string | No | — | Clase FA a la izquierda del título. |
| `feedback` | string | No | `both` | Feedback de clic del botón X (`both` \| `press` \| `ripple` \| `pulse` \| `none`). |

> El cierre se declara en el nodo: `"action": { "type": "CLOSE_MODAL", "targetId": "..." }` (los hijos del modal, p. ej. Cancelar, lo disparan).

## Valores aceptados

`icon`: clase FA completa, p. ej. `fa-solid fa-user-plus`.

## Ejemplos

### Básico — modal de alta/edición

```json
{
  "id": "users-create-modal",
  "type": "MODAL",
  "properties": {
    "title": "Nuevo usuario",
    "editTitle": "Editar usuario",
    "icon": "fa-solid fa-user-plus",
    "description": "Completa la información del usuario."
  },
  "children": [
    {
      "id": "user-form",
      "type": "FORM",
      "properties": { "submitLabel": "Guardar usuario" },
      "children": [
        { "id": "email", "type": "INPUT", "properties": { "name": "email", "label": "Correo", "inputType": "EMAIL", "required": true } }
      ],
      "action": { "type": "API", "operationId": "users.save", "endpoint": "/api/v1/users", "method": "POST" }
    }
  ],
  "action": { "type": "CLOSE_MODAL", "targetId": "users-create-modal" }
}
```

### Abrir el modal desde un botón

```json
{
  "id": "users-create-btn",
  "type": "BUTTON",
  "properties": { "label": "Nuevo usuario", "variant": "primary", "icon": "fa-solid fa-plus" },
  "action": { "type": "OPEN_MODAL", "targetId": "users-create-modal" }
}
```

## Notas

- **Cierre**: botón X, Cancelar y `Esc`; **no** se cierra con click fuera (evita perder datos por accidente).
- `editTitle` se usa cuando el contexto tiene `activeRow` (tabla con edición por fila).
- Los modales viven como hijos del `PAGE` (ocultos por defecto) y se controlan con `OPEN_MODAL`/`CLOSE_MODAL` desde cualquier componente.
- `FORM` con `action` `API` y endpoint con `{id}` + `PUT` permite editar el registro de la fila activa desde el mismo modal de alta.
