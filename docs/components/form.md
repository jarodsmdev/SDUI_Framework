# FORM

> Contenedor de campos con envío controlado: `Guardar` (POST/PUT y cierra) y `Aplicar` (envía y reformatea sin cerrar).

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`FORM` agrupa campos (`INPUT`, `SELECT`, `CHECKBOX`, `TEXTAREA`, ...) en un `FormContext` con valores, errores y validación. Su `action` (declarada en el nodo) define a qué endpoint se envía. En **alta** hace `POST`; en **edición** (cuando hay fila activa) hace `PUT /{id}`. Si `applyLabel` está declarado, agrega un segundo botón **Aplicar** que envía igual pero **sin cerrar el modal** y reformatea los `TEXTAREA` con `formatToggle`.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `submitLabel` | string | No | `Guardar` | Texto del botón de envío principal. |
| `applyLabel` | string | No | — | Si se declara, agrega el botón **Aplicar** (envía sin cerrar + reformatea `formatToggle`). |
| `title` | string | No | — | Título opcional del formulario. |
| `description` | string | No | — | Descripción opcional. |
| `feedback` | string | No | `both` | Feedback de clic de Cancelar/Aplicar/Guardar (`both` \| `press` \| `ripple` \| `pulse` \| `none`). |

> La acción va en el nodo: `"action": { "type": "API", "endpoint": "/api/v1/users", "method": "POST" }`.

## Valores aceptados

`action` (del nodo): tipo `API` con `endpoint` y `method`. El `endpoint` puede contener `{id}` (se resuelve con la fila activa) — necesario para `PUT`/`DELETE` y para casos como clonar.

## Ejemplos

### Básico — alta (POST)

```json
{
  "id": "user-form",
  "type": "FORM",
  "properties": { "submitLabel": "Guardar usuario" },
  "children": [
    { "id": "firstName", "type": "INPUT", "properties": { "name": "firstName", "label": "Nombre", "inputType": "TEXT", "required": true } },
    { "id": "email", "type": "INPUT", "properties": { "name": "email", "label": "Correo", "inputType": "EMAIL", "required": true } },
    { "id": "active", "type": "CHECKBOX", "properties": { "name": "active", "label": "Usuario activo", "defaultValue": true } }
  ],
  "action": { "type": "API", "operationId": "users.save", "endpoint": "/api/v1/users", "method": "POST" }
}
```

### Edición con `Aplicar` (PUT + reformateo sin cerrar)

```json
{
  "id": "config-form",
  "type": "FORM",
  "properties": { "submitLabel": "Guardar", "applyLabel": "Aplicar" },
  "children": [
    { "id": "module", "type": "INPUT", "properties": { "name": "module", "label": "Módulo", "required": true } },
    { "id": "configuration", "type": "TEXTAREA", "properties": { "name": "configuration", "label": "Configuración JSON", "rows": 20, "json": true, "formatToggle": "formatJson" } },
    { "id": "formatJson", "type": "CHECKBOX", "properties": { "name": "formatJson", "label": "Mostrar JSON", "variant": "switch", "defaultValue": true } }
  ],
  "action": { "type": "API", "operationId": "configs.update", "endpoint": "/api/v1/ui/admin/configurations/{id}", "method": "PUT" }
}
```

## Notas

- **Edición vs alta**: si el contexto tiene `activeRow`, el envío incluye el id (la fila activa) — en modal de tabla eso significa `PUT /{id}`; sin fila, `POST`.
- **Validación**: bloquea el submit si hay obligatorios vacíos o errores (p. ej. JSON inválido en un `TEXTAREA json`); los errores de campo se muestran dentro del modal (banner inline con `detail`/`errors` del `ProblemDetail`), no como toast.
- **Toast**: el éxito (cualquier 2xx) muestra toast — `action.successMessage` o mensaje genérico por método; el fallo muestra toast de error con el detalle del servidor.
- **`formatToggle`**: al precargar, el `FORM` formatea cada `TEXTAREA` con `formatToggle` según el valor inicial de su switch; **Aplicar** los reformatea a pretty, activa el switch, refresca datos y notifica solo con toast.
- **`CHECKBOX` switch** dentro de un formulario ocupa una columna simple (para ir a la derecha de otro campo).
