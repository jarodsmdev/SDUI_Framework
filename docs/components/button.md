# BUTTON

> Botón que dispara una acción declarativa (`OPEN_MODAL`, `API`, `NAVIGATE`, ...).

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`BUTTON` es un disparador visual de acciones. Nunca ejecuta código arbitrario: solo referencia una `action` declarada en el JSON, que `ActionExecutor` resuelve con el catálogo controlado del backend (`OPEN_MODAL`, `API`, `NAVIGATE`, `CLOSE_MODAL`, `REFRESH_DATA`, `COPY_CONFIG`, `DOWNLOAD_CONFIG`). Dentro de un `FORM`, `htmlType: "submit"` envía el formulario.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `label` | string | **Sí** | — | Texto del botón. |
| `variant` | string | No | `primary` | Estilo visual. |
| `icon` | string | No | — | Clase completa de Font Awesome (p. ej. `fa-solid fa-plus`). |
| `htmlType` | string | No | `button` | Tipo HTML del `<button>`: `button`, `submit` o `reset`. |
| `feedback` | string | No | `both` | Feedback de clic: escala + onda, solo escala, solo onda, pulsación o desactivado. |

> La acción no va en `properties`: se declara en el nodo como `"action": { ... }`.

## Valores aceptados

`variant`:

| Valor | Resultado |
|---|---|
| `primary` (default) | Botón azul sólido. |
| `secondary` | Botón con borde y fondo neutro. |
| `ghost` | Botón sin borde (solo texto). |

`htmlType`: `button` (default) | `submit` | `reset`.

`feedback`:

| Valor | Resultado |
|---|---|
| `both` (default) | Escala al presionar (`active:scale-[0.97]`) + onda (ripple) desde el punto del clic. |
| `press` | Solo la escala al presionar. |
| `ripple` | Solo la onda desde el punto del clic. |
| `pulse` | Animación de pulsación al presionar (escala 1 → 1.4 → 0.9 → 1, `0.4s`); sin onda. |
| `none` | Sin feedback de clic. |

`icon`: cualquier clase FA, p. ej. `fa-solid fa-plus`, `fa-solid fa-trash`, `fa-solid fa-pen`.

## Ejemplos

### Básico — abrir un modal

```json
{
  "id": "users-create-btn",
  "type": "BUTTON",
  "properties": { "label": "Nuevo usuario", "variant": "primary", "icon": "fa-solid fa-plus" },
  "action": { "type": "OPEN_MODAL", "targetId": "users-create-modal" }
}
```

### Submit de formulario

```json
{
  "id": "save-btn",
  "type": "BUTTON",
  "properties": { "label": "Guardar", "htmlType": "submit" }
}
```

### Acción API con mensaje de éxito propio

```json
{
  "id": "export-btn",
  "type": "BUTTON",
  "properties": { "label": "Exportar", "variant": "secondary", "icon": "fa-solid fa-download" },
  "action": { "type": "API", "operationId": "users.export", "endpoint": "/api/v1/users/export", "method": "GET", "successMessage": "Exportación iniciada." }
}
```

## Notas

- `htmlType: "submit"` solo tiene efecto dentro de un `FORM`; si no hay formulario, no hace nada.
- Un botón sin `action` (y sin `submit`) se renderiza pero es inerte.
- El toast de éxito usa `action.successMessage` o un mensaje genérico por método (`POST` → creado, `PUT/PATCH` → actualizado, `DELETE` → eliminado).
- El feedback de clic está **activo por defecto** en todos los botones de la plataforma (también en acciones de tabla, menús y modales); `feedback: "none"` lo desactiva solo en ese componente. La onda usa `currentColor`, por lo que se adapta al color de texto de cada variante.
