# Iconos

> Convención de iconografía: Font Awesome 6 (clases `fa-solid`) referenciadas desde el JSON por la propiedad `icon` y usadas en la shell de la aplicación.

**[← Índice: Referencia](../../README.md#referencia)**

## Qué es y para qué sirve

Los iconos dan lenguaje visual a las acciones y secciones. La plataforma usa **Font Awesome 6.5.2** cargado por CDN en `frontend/index.html`. El JSON de las vistas nunca envía rutas de imagen ni SVG: solo envía la **clase FA completa** en la propiedad `icon` (p. ej. `fa-solid fa-plus`), y cada componente decide tamaño, color y posición (se adapta al tema claro/oscuro). En la shell (navbar, header, toasts) los iconos están declarados directamente en el código de `App.tsx`.

## Propiedades

### Dónde se declara `icon` en el JSON

| Componente / uso | Campo | Ejemplo |
|---|---|---|
| `BUTTON` | `properties.icon` | `fa-solid fa-plus` |
| `MODAL` | `properties.icon` | `fa-solid fa-user-plus` |
| `CONFIRM_MODAL` | `properties.icon` | `fa-solid fa-trash` |
| `DROPDOWN` (trigger) | `properties.icon` | `fa-solid fa-ellipsis-vertical` |
| `DROPDOWN` / `TABLE.rowActions` (ítems) | ítem `.icon` | `fa-solid fa-pen` |
| `CHECKBOX` variant `switch` | `properties.icon` | `fa-solid fa-code` |

> `icon` es opcional en todos los casos: sin él, el componente no renderiza ningún ícono.

### Formato

```text
fa-solid fa-<nombre-del-icono>
```

- Prefijo fijo `fa-solid` (estilo sólido).
- Nombre del icono en kebab-case (`fa-circle-check`, `fa-ellipsis-vertical`).
- Una sola clase por icono; el componente agrega las de presentación (`text-xs`, `w-4`, colores `text-slate-400`, etc.).

**Normalización automática** (`frontend/src/components/core/icons.ts`, aplicada en todos los componentes que leen `icon`): si el valor no trae prefijo de estilo, el frontend lo completa, de modo que estas tres formas son equivalentes:

| Declarado en el JSON | Resultado renderizado |
|---|---|
| `fa-solid fa-users` | `fa-solid fa-users` (tal cual) |
| `fas fa-users` | `fas fa-users` (tal cual) |
| `fa-users` | `fa-solid fa-users` (prefijo agregado) |
| `users` | `fa-solid fa-users` (prefijo + `fa-` agregados) |

> Sin esta normalización, `fa-users` solo queda invisible: en FA6 la `font-family` solo la aplican las clases de estilo (`.fa-solid`, `.fas`, `.fa`...), no las de icono.

## Valores aceptados

Catálogo en uso en el repositorio (seed + shell):

| Clase FA | Uso habitual |
|---|---|
| `fa-solid fa-plus` | Crear registro (botón de alta) |
| `fa-solid fa-pen` | Editar (acción de fila / menú) |
| `fa-solid fa-pen-to-square` | Editar (admin de configuraciones) |
| `fa-solid fa-trash` | Eliminar (acciones destructivas) |
| `fa-solid fa-eye` | Ver detalle |
| `fa-solid fa-clone` | Clonar |
| `fa-solid fa-copy` / `fa-solid fa-download` | Copiar / descargar configuración |
| `fa-solid fa-file-code` / `fa-solid fa-file-csv` | Formatos de exportación |
| `fa-solid fa-code` | Estado del switch JSON (`FORMATTED`/`RAW`) |
| `fa-solid fa-users` / `fa-solid fa-user-plus` | Sección usuarios / alta de usuario |
| `fa-solid fa-box` / `fa-solid fa-box-open` | Sección productos / abrir caja |
| `fa-solid fa-file-invoice` / `fa-solid fa-file-circle-plus` | Sección órdenes / nueva orden |
| `fa-solid fa-sliders` | Sección configuraciones |
| `fa-solid fa-layer-group` | Marca del sidebar |
| `fa-solid fa-ellipsis-vertical` | Trigger de menú por fila |
| `fa-solid fa-magnifying-glass` | Filtro de tabla / búsqueda |
| `fa-solid fa-circle-check` / `fa-solid fa-circle-xmark` | Booleanos en tabla (verdadero / falso) |
| `fa-solid fa-circle-exclamation` / `fa-solid fa-triangle-exclamation` | Errores y alertas |
| `fa-solid fa-circle-notch` (+ `fa-spin`) | Indicador de carga |
| `fa-solid fa-xmark` | Cerrar (toasts, errores, widgets) |
| `fa-solid fa-chevron-up` / `fa-chevron-down` / `fa-chevron-left` / `fa-chevron-right` | Flechas: búsqueda, colapso, breadcrumb |
| `fa-solid fa-sun` / `fa-solid fa-moon` | Toggle de tema (shell) |

## Ejemplos

### Botón con icono

```json
{
  "id": "users-create-btn",
  "type": "BUTTON",
  "properties": { "label": "Nuevo usuario", "variant": "primary", "icon": "fa-solid fa-plus" },
  "action": { "type": "OPEN_MODAL", "targetId": "users-create-modal" }
}
```

### Acciones de fila con iconos

```json
"rowActions": [
  { "label": "Editar", "icon": "fa-solid fa-pen", "variant": "secondary", "action": { "type": "OPEN_MODAL", "targetId": "users-create-modal" } },
  { "separator": true },
  { "label": "Eliminar", "icon": "fa-solid fa-trash", "variant": "danger", "action": { "type": "OPEN_MODAL", "targetId": "users-delete-modal" } }
]
```

### Modal de confirmación con icono

```json
{
  "id": "users-delete-modal",
  "type": "CONFIRM_MODAL",
  "properties": {
    "title": "Eliminar usuario",
    "icon": "fa-solid fa-trash",
    "confirmLabel": "Eliminar",
    "variant": "danger"
  },
  "action": { "type": "API", "endpoint": "/api/v1/users/{id}", "method": "DELETE" }
}
```

### En la shell (App.tsx)

```tsx
<i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`} aria-hidden="true" />
<i className={`${v.icon} w-4 shrink-0 text-center`} aria-hidden="true" />   // ícono de sección del navbar
```

## Notas

- **Fuente**: `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css` (CDN en `frontend/index.html`); sin build de iconos propio.
- **Regla de seguridad**: el JSON solo debe contener clases `fa-solid fa-*`. No se aceptan URLs de imagen, SVG inline ni clases Tailwind arbitrarias desde la configuración.
- **Normalización**: el frontend completa el prefijo de estilo que falte (`iconClass` en `components/core/icons.ts`), así `fa-users` funciona igual que `fa-solid fa-users`; se aplica en BUTTON, CHECKBOX (switch), MODAL, CONFIRM_MODAL, DROPDOWN (trigger e ítems) y TABLE (`rowActions` en línea).
- **Validación**: el backend **no** valida el contenido de `icon` (es una propiedad libre); la convención la mantiene el autor de la vista y esta documentación.
- **Presentación**: tamaño y color los fija cada componente (p. ej. `text-xs text-slate-400`, `text-blue-600` en ítems activos); el JSON no envía tamaño ni color de icono.
- **Shell**: los iconos del navbar, header, breadcrumb, tema y toasts están quemados en `App.tsx` (no provienen del JSON).
- Al agregar un icono nuevo al seed, anotarlo en la tabla del catálogo para mantenerla completa.
