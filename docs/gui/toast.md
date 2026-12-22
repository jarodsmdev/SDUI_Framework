# Toast

> Notificación flotante (inferior derecha) que informa el resultado de cada acción: éxito o error.

**[← Índice: Plataforma (GUI)](../../README.md#plataforma-gui)**

## Qué es y para qué sirve

El `toast` es el canal de feedback de la aplicación para el resultado de las acciones ejecutadas por `ActionExecutor` y por los formularios. Aparece en la esquina inferior derecha con un mensaje, un ícono según la variante, una **barra de progreso** que marca el tiempo restante y un botón `×` para cerrarlo. Los toasts **se apilan** (cola FIFO): se muestran como máximo **3** a la vez y cada uno tiene su propio temporizador; si llegan más, se cuentan en un **globo `+N`** debajo de la pila.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `message` | string | **Sí** | — | Texto mostrado en la notificación. |
| `variant` | string | No | `success` | Tipo de notificación (color + ícono). |

Constantes de comportamiento (`frontend/src/App.tsx`):

| Constante | Valor | Descripción |
|---|---|---|
| `TOAST_DURATION_MS` | `3500` | Milisegundos visibles antes de empezar la salida (por toast). |
| `TOAST_EXIT_MS` | `240` | Duración de la animación de salida. |
| `MAX_VISIBLE_TOASTS` | `3` | Toasts visibles a la vez; el resto se cuentan en el globo. |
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

- **Apilamiento (cola FIFO)**: `showToast` encola el toast en lugar de reemplazar al anterior. Los primeros `MAX_VISIBLE_TOASTS` (3) se muestran (el más arriba es el más antiguo, el más abajo el más reciente) y **cada uno arranca su temporizador al entrar en la pila** (los que esperan en el globo no consumen tiempo). Al salir el primero de la cola (tempo o `×`), el siguiente entra con su duración completa.
- **Globo `+N`**: si hay más de 3 encolados, se muestra una píldora `+N` debajo de la pila con el número de pendientes; incrementa con cada toast nuevo y decrementa a medida que los visibles salen y los pendientes entran.
- **Salida**: al cumplirse `TOAST_DURATION_MS` cambia a estado `leaving` (animación `sdui-toast-out`, 240 ms — se desvanece moviéndose **hacia arriba**, en el mismo sentido del flujo de la pila) y luego se desmonta; el botón `×` (`aria-label="Cerrar notificación"`, uno por toast) dispara la misma salida de forma individual.
- **Rotación suave de la pila (FLIP)**: cuando un toast sale y el siguiente de la cola entra, los visibles restantes **se deslizan** a su nueva posición (280 ms, misma curva `cubic-bezier(0.21, 1.02, 0.73, 1)` que la entrada) en lugar de brincar; el nuevo toast entra abajo con `sdui-toast-in`. Se implementa midiendo `offsetTop` antes/después del commit (`useLayoutEffect` + Web Animations API en `App.tsx`), sin librerías externas.
- **Accesibilidad**: cada toast usa `role="status"`; el globo declara `aria-label` con el número de pendientes.
- **Errores de formulario**: las validaciones de campo y el `ProblemDetail` se pintan **dentro** del modal (banner inline), nunca como toast — el toast queda para resultados de acciones.
- El estado y las animaciones viven en `App.tsx` + `frontend/src/index.css` (`@keyframes sdui-toast-in/out/progress`); no hay un componente React separado.
