# NAVBAR

> Shell de navegación: sidebar con marca, secciones y colapso + header sticky con breadcrumb, título, selector móvil y toggle de tema.

**[← Índice: Componentes SDUI](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`NAVBAR` es el armazón fijo de la aplicación. Es un componente normal del catálogo (registrado en backend y frontend): su definición vive en una vista JSON publicada (seed `navbar`, editable desde el admin) y el frontend la renderiza en `App.tsx` mediante `DynamicRenderer`, en lugar de tener el marcado quemado en React.

Renderiza dos zonas dentro de un layout de página completa:

1. **Sidebar** (`<aside>`): marca (ícono + título + subtítulo), botón de colapso (opcional), lista de hijos `NAV_ITEM` y tarjeta de pie (opcional).
2. **Header** (`<header>` sticky): breadcrumb (`{breadcrumbRoot} › {sección activa}`), `h1` con el título de la vista cargada, selector móvil de secciones (solo `< lg`) y toggle de tema (opcional).

El contenido principal de la vista se inyecta a través de la prop `content` que `DynamicRenderer` pasa a la raíz (el `App` coloca allí la tarjeta de la vista activa).

## Propiedades

| Campo | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `brandIcon` | string | No | `fa-solid fa-layer-group` | Identificador FA de la marca (normalizado con `iconClass`). |
| `brandTitle` | string | No | `SDUI Platform` | Título de la marca. |
| `brandSubtitle` | string | No | `Framework PoC` | Subtítulo de la marca. |
| `sectionLabel` | string | No | `Secciones` | Encabezado de la lista de secciones; cadena vacía lo oculta. |
| `breadcrumbRoot` | string | No | `Plataforma` | Primer nivel del breadcrumb. |
| `footerTitle` | string | No | — | Título de la tarjeta del pie (solo con sidebar expandido). |
| `footerDescription` | string | No | — | Texto de la tarjeta del pie. |
| `collapsible` | boolean | No | `true` | Muestra el botón de colapso del sidebar. |
| `mobileNav` | boolean | No | `true` | Muestra el selector de secciones para móvil en el header. |
| `themeToggle` | boolean | No | `true` | Muestra el botón claro/oscuro en el header. |

**Hijos:** obligatorio al menos un hijo, y **todos** deben ser `NAV_ITEM` (validado en el backend con `validateChildren`).

## Valores aceptados

- `targetViewId` de cada `NAV_ITEM` debe corresponder a un `viewId` publicado (si no existe, la vista activa mostrará el estado de error de carga).
- El estado activo de una sección se calcula comparando `targetViewId` con el `viewId` activo del contexto.
- Estado local (no viene del JSON): `theme` (`localStorage["theme"]`), `sidebarCollapsed` (`localStorage["sidebar-collapsed"]`) y el `viewId` activo.

## Ejemplos

```json
{
  "id": "app-navbar",
  "type": "NAVBAR",
  "properties": {
    "brandIcon": "fa-solid fa-layer-group",
    "brandTitle": "SDUI Platform",
    "brandSubtitle": "Framework PoC",
    "sectionLabel": "Secciones",
    "breadcrumbRoot": "Plataforma",
    "footerTitle": "Renderizado por JSON",
    "footerDescription": "La vista se construye desde la configuración publicada por el backend.",
    "collapsible": true,
    "mobileNav": true,
    "themeToggle": true
  },
  "children": [
    { "id": "nav-users", "type": "NAV_ITEM", "properties": { "label": "Usuarios", "icon": "fa-solid fa-users", "targetViewId": "users-page" } },
    { "id": "nav-products", "type": "NAV_ITEM", "properties": { "label": "Productos", "icon": "fa-solid fa-box", "targetViewId": "products-page" } }
  ]
}
```

## Notas

- El `App` busca esta configuración una sola vez con `GET /api/v1/ui/views/navbar` y la valida con Zod antes de renderizar; si falla, muestra una pantalla de error con botón **Reintentar**.
- La vista inicial activa es el `targetViewId` del primer `NAV_ITEM` (si el navbar no define ninguno, el contenido muestra un aviso).
- `sectionLabel`, `footerTitle` y `footerDescription` son opcionales; los booleandos se desactivan con `false`.
- Ver también: [NAV_ITEM](nav-item.md) y [shell navbar](../gui/navbar.md).
