# Toast

> Notificación flotante (inferior derecha) que informa el resultado de cada acción: éxito o error.

**[← Índice: Plataforma (GUI)](../../README.md#plataforma-gui)**

## Qué es y para qué sirve

El `toast` es el canal de feedback de la aplicación para el resultado de las acciones ejecutadas por `ActionExecutor` y por los formularios. Aparece en la esquina inferior derecha con un mensaje, un ícono según la variante, una **barra de progreso** que marca el tiempo restante y un botón `×` para cerrarlo. Solo hay **una instancia**: si llega un resultado nuevo, reemplaza al anterior (reiniciando animación y temporizadores).

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `message` | string | **Sí** | — | Texto mostrado en la notificación. |
| `variant` | string | No | `success` | Tipo de notificación (color + ícono). |

Constantes de comportamiento (`frontend/src/App.tsx`):

| Constante | Valor | Descripción |
|---|---|---|
| `TOAST_DURATION_MS` | `3500` | Milisegundos visibles antes de empezar la salida. |
| `TOAST_EXIT_MS` | `240` | Duración de la animación de salida. |
| Posición | `fixed bottom-6 right-6` | Esquina inferior derecha, sobre todo (`z-[60]`). |

## Valores aceptados

`variant`:

| Valor | Apariencia | Ícono |
|---|---|---|
| `success` (default) | Fondo oscuro neutro (`slate`) | `fa-circle-check` verde (`emerald`) |
| `error` | Fondo rojo (`rose`) | `fa-circle-exclamation` rosa |

**Reglas de disparo** (qué mensaje se muestra):

| Origen | Éxito | Error |
|---|---|---|
| Acción `API` | Cualquier **2xx** → `action.successMessage` o mensaje genérico por método (`POST` → "Registro creado correctamente.", `PUT/PATCH` → "Registro actualizado correctamente.", `DELETE` → "Registro eliminado correctamente.") | status no-2xx o fallo de red → `serverErrorMessage`: `errors[]` del `ProblemDetail`, luego `detail`, o fallback genérico |
| `Form` (submit) | Igual que acción `API` | Los errores **no** van al toast: se muestran en el banner inline del modal |
| `COPY_CONFIG` / `DOWNLOAD_CONFIG` | Mensaje fijo del caso | Mensaje fijo de fallo |

## Ejemplos

### Acción API con mensaje de éxito propio

```json
{
  "type": "API",
  "operationId": "users.delete",
  "endpoint": "/api/v1/users/{id}",
  "method": "DELETE",
  "successMessage": "Usuario eliminado."
}
```

> Sin `successMessage`, el toast usa el mensaje genérico del método (`DELETE` → "Registro eliminado correctamente.").

### Desparo desde el código (contexto SDUI)

```ts
const { showToast } = useSdui();

showToast('Configuración copiada al portapapeles.');          // variant: 'success' (default)
showToast('No se pudo copiar la configuración.', 'error');    // variant: 'error'
```

### Toast de error (fallo de red o 4xx/5xx)

```text
✕ No se pudo cargar la información.   ← derivado del detail del ProblemDetail
```

## Notas

- **Una sola instancia**: `showToast` limpia los temporizadores previos, incrementa un `id` (el `key` del DOM) y reinicia la animación de entrada (`sdui-toast-in`) y la barra de progreso (`sdui-toast-progress`, `scaleX` 1 → 0).
- **Salida**: al cumplirse `TOAST_DURATION_MS` cambia a estado `leaving` (animación `sdui-toast-out`, 240 ms) y luego se desmonta; el botón `×` (`aria-label="Cerrar notificación"`) dispara la misma salida.
- **Accesibilidad**: el contenedor usa `role="status"`.
- **Errores de formulario**: las validaciones de campo y el `ProblemDetail` se pintan **dentro** del modal (banner inline), nunca como toast — el toast queda para resultados de acciones.
- El estado y las animaciones viven en `App.tsx` + `frontend/src/index.css` (`@keyframes sdui-toast-in/out/progress`); no hay un componente React separado.
