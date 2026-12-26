# NAV_ITEM

> Sección del navbar: etiqueta, ícono y vista destino; se resalta automáticamente cuando está activa.

**[← Índice: Componentes SDUI](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`NAV_ITEM` es un hijo de [`NAVBAR`](navbar.md): representa una entrada de navegación del sidebar. Al hacer clic ejecuta la acción `NAVIGATE` hacia `targetViewId` (a través del `ActionExecutor` del contexto) y se resalta cuando su `targetViewId` coincide con el `viewId` activo.

El selector móvil del header se deriva de los mismos `NAV_ITEM` (mismo `label`/`icon`/`targetViewId`), sin duplicar configuración.

## Propiedades

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `label` | string | **Sí** | Nombre de la sección (sidebar, breadcrumb y título del botón móvil). |
| `icon` | string | **Sí** | Identificador FA del ícono (normalizado con `iconClass`). |
| `targetViewId` | string | **Sí** | `viewId` de la vista a cargar al hacer clic. |

## Valores aceptados

- `targetViewId`: identificador de una vista publicada (`users-page`, `products-page`, `orders-page`, `admin-configs-page`, …).
- `icon`: convención FA ver [Iconos](../referencia/iconos.md).

## Ejemplos

```json
{
  "id": "nav-users",
  "type": "NAV_ITEM",
  "properties": {
    "label": "Usuarios",
    "icon": "fa-solid fa-users",
    "targetViewId": "users-page"
  }
}
```

## Notas

- El backend exige `label`, `icon` y `targetViewId` no vacíos (`NavItemComponent`).
- `NAVBAR` rechaza cualquier hijo que no sea `NAV_ITEM`.
- En el sidebar colapsado la etiqueta pasa a `title` (tooltip) y el ícono queda centrado.
- La activación es visual únicamente: la autorización sigue siendo responsabilidad del backend.
