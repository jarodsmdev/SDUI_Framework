# Navbar (shell)

> Armazón de la aplicación construido desde el JSON de la vista `navbar` publicada por el backend.

**[← Índice: Plataforma (GUI)](../../README.md#plataforma-gui)**

## Qué es y para qué sirve

El navbar (shell) es el armazón fijo de la interfaz. **Viene del JSON**: el backend publica una vista dedicada con `viewId: "navbar"` (seed en `UiSeedConfig`, editable desde el admin como cualquier otra configuración) y el frontend la carga al arrancar con `GET /api/v1/ui/views/navbar`, la valida con Zod y la renderiza con `DynamicRenderer` → `componentRegistry["NAVBAR"]`.

```text
GET /api/v1/ui/views/navbar → Zod → DynamicRenderer → Navbar.tsx → aside + header + slot de contenido
```

El componente [`NAVBAR`](../components/navbar.md) dibuja las dos zonas:

1. **Sidebar** (`<aside>`): marca, botón de colapso, secciones (`NAV_ITEM` hijos) y tarjeta de pie.
2. **Header** (`<header>` sticky): breadcrumb, `h1` con el título de la vista cargada, selector móvil y toggle de tema.

El contenido de la vista activa se inyecta en el slot `content` que `App.tsx` pasa a `DynamicRenderer` (la tarjeta con icono, título, `viewId`/`schema` y badge “Publicada”).

## Propiedades

La configuración es una `ViewConfiguration` normal (`viewId: "navbar"`); el detalle de `properties` e hijos está en [NAVBAR](../components/navbar.md) y [NAV_ITEM](../components/nav-item.md).

Estado local de la shell (no viene del JSON):

| Propiedad | Tipo | Persistencia | Descripción |
|---|---|---|---|
| `sidebarCollapsed` | boolean | `localStorage["sidebar-collapsed"]` (`"true"`/`"false"`) | Colapso del sidebar. |
| `theme` | `light` \| `dark` | `localStorage["theme"]` | Tema; sin valor guardado usa `prefers-color-scheme`. |
| `viewId` | string | — (memoria) | Sección activa; inicia en el `targetViewId` del primer `NAV_ITEM`. |
| `viewTitle` | string | — (memoria) | `title` de la vista cargada (fallback `Constructor de pantallas`). |

Estos valores se exponen a los componentes a través de `SduiContext` (`viewId`, `viewTitle`, `theme`, `toggleTheme`, `sidebarCollapsed`, `toggleSidebar`).

## Valores aceptados

- `theme`: `light` | `dark`.
- `sidebarCollapsed`: `true` | `false` (default `false` si no hay clave en `localStorage`).
- Breakpoints: el sidebar completo es visible desde `lg` (`hidden lg:flex`); por debajo de `lg` solo se navega con el selector de íconos del header.
- Los `targetViewId` deben existir publicados; si la vista activa falla al cargar, la tarjeta de contenido muestra el estado de error.

## Ejemplos

### Agregar una sección al navbar

Editar la vista `navbar` desde el admin (Configuraciones → Editar) y agregar un hijo `NAV_ITEM`:

```json
{
  "id": "nav-reports",
  "type": "NAV_ITEM",
  "properties": {
    "label": "Reportes",
    "icon": "fa-solid fa-chart-column",
    "targetViewId": "reports-page"
  }
}
```

> La vista `reports-page` debe existir publicada en el backend (`GET /api/v1/ui/views/reports-page`); si no, la app mostrará el estado de error de carga de esa sección.

### Cambiar la marca o desactivar toggles

```json
{
  "brandTitle": "Mi plataforma",
  "brandIcon": "fa-solid fa-cube",
  "sectionLabel": "",
  "themeToggle": false
}
```

## Notas

- **Seed**: `UiSeedConfig` publica `navbar` con las 4 secciones actuales; si la última versión tiene `source = ADMIN` (fue editada desde el admin), el seed la salta.
- **Carga al arrancar**: mientras el navbar no resuelve, `App.tsx` muestra una pantalla de carga; si falla (red, JSON inválido), una pantalla de error con botón **Reintentar** (reintenta el `GET` sin recargar la página).
- **Sin secciones**: si el navbar no tiene ningún `NAV_ITEM` con `targetViewId`, el contenido muestra un aviso y no se carga ninguna vista.
- **Colapso**: el botón circular en el borde derecho del sidebar (`fa-chevron-left` / `fa-chevron-right`) siempre está visible, incluso colapsado; se oculta si `collapsible: false`.
- **Header sticky** (`z-20`): queda fijo al hacer scroll; el breadcrumb muestra `{breadcrumbRoot} › {label de la sección activa}`.
- **Tema**: `fa-sun` / `fa-moon` según el tema actual; el valor se persiste en `localStorage["theme"]`.
- **Contenido**: la tarjeta de la vista activa (icono/sección, `viewId`, schema, badge) vive en `App.tsx` y se pasa como `content`; el resto del shell es 100 % JSON.
