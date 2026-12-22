# Navbar

> Shell de navegación de la aplicación: sidebar izquierdo con las secciones y header sticky con breadcrumb, título, selector móvil y toggle de tema.

**[← Índice: Plataforma (GUI)](../../README.md#plataforma-gui)**

## Qué es y para qué sirve

El navbar (shell) es el armazón fijo de la interfaz: no viene del JSON de las vistas, está implementado en `frontend/src/App.tsx` y rodea al `DynamicRenderer`. Tiene dos zonas:

1. **Sidebar** (`<aside>`): marca, lista de secciones (`VIEWS`) y botón de colapso. Al colapsar queda angosto (solo íconos); la marca permanece siempre visible.
2. **Header** (`<header>` sticky): breadcrumb (`Plataforma › Sección`), `h1` con el título de la vista, selector de secciones para móvil (solo pantallas `< lg`) y toggle de tema claro/oscuro.

Cada clic en una sección cambia el `viewId` activo y la app carga la configuración correspondiente desde `GET /api/v1/ui/views/{viewId}`.

## Propiedades

Configuración declarada en `App.tsx` (constante `VIEWS`):

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `id` | string | **Sí** | `viewId` de la vista a cargar (p. ej. `users-page`). |
| `label` | string | **Sí** | Nombre de la sección en el sidebar, el breadcrumb y el selector móvil. |
| `icon` | string | **Sí** | Clase FA del ícono de la sección (ver [Iconos](../referencia/iconos.md)). |

Estado local de la shell:

| Propiedad | Tipo | Persistencia | Descripción |
|---|---|---|---|
| `sidebarCollapsed` | boolean | `localStorage["sidebar-collapsed"]` (`"true"`/`"false"`) | Colapso del sidebar. |
| `theme` | `light` \| `dark` | `localStorage["theme"]` | Tema; sin valor guardado usa `prefers-color-scheme`. |
| `viewId` | string | — (memoria) | Sección activa; inicia en `VIEWS[0]`. |

## Valores aceptados

- `theme`: `light` | `dark`.
- `sidebarCollapsed`: `true` | `false` (default `false` si no hay clave en `localStorage`).
- Breakpoints: el sidebar completo es visible desde `lg` (`hidden lg:flex`); por debajo de `lg` solo se navega con el selector de íconos del header.
- Íconos de sección actuales: `fa-solid fa-users`, `fa-solid fa-box`, `fa-solid fa-file-invoice`, `fa-solid fa-sliders`.

## Ejemplos

### Agregar una sección al navbar

Editar la constante `VIEWS` en `frontend/src/App.tsx`:

```ts
const VIEWS = [
  { id: 'users-page', label: 'Usuarios', icon: 'fa-solid fa-users' },
  { id: 'products-page', label: 'Productos', icon: 'fa-solid fa-box' },
  { id: 'orders-page', label: 'Órdenes', icon: 'fa-solid fa-file-invoice' },
  { id: 'admin-configs-page', label: 'Configuraciones', icon: 'fa-solid fa-sliders' },
  // nueva sección:
  { id: 'reports-page', label: 'Reportes', icon: 'fa-solid fa-chart-column' },
]
```

> La vista `reports-page` debe existir publicada en el backend (`GET /api/v1/ui/views/reports-page`), si no la app mostrará el estado de error de carga.

### Marca del sidebar

```tsx
<div className="flex h-10 w-10 ... bg-blue-600 ...">
  <i className="fa-solid fa-layer-group" aria-hidden="true" />
</div>
<p>SDUI Platform</p>      {/* solo visible si el sidebar no está colapsado */}
<p>Framework PoC</p>
```

## Notas

- **Sin JSON**: el navbar no se describe en `ViewConfiguration`; sus `VIEWS` están quemados en `App.tsx`. Si en el futuro se quiere configurable, debería venir de una config de plataforma (fuera del alcance del PoC).
- **Colapso**: el botón circular en el borde derecho del sidebar (`fa-chevron-left` / `fa-chevron-right`) siempre está visible, incluso colapsado; la etiqueta usa `title` + `aria-label` dinámicos.
- **Header sticky** (`z-20`): queda fijo al hacer scroll; el breadcrumb muestra `Plataforma › {label}` y el `h1` el `title` de la `ViewConfiguration` cargada (fallback `Constructor de pantallas`).
- **Selector móvil**: mismo `VIEWS` renderizado como botones cuadrados de ícono (`lg:hidden`), con estado activo resaltado.
- **Tema**: `fa-sun` / `fa-moon` según el tema actual; el valor se persiste en `localStorage["theme"]`.
- **Pie del sidebar** (solo expandido): tarjeta informativa "Renderizado por JSON".
