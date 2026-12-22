# PAGE

> Contenedor raíz de la vista: encabezado con título y descripción, y render recursivo de todos sus hijos.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`PAGE` es el nodo **raíz** del árbol de configuración de una vista (el campo `layout` de la `ViewConfiguration`). Encapsula la cabecera de la pantalla (título y descripción) y renderiza recursivamente todos sus hijos (`BUTTON`, `TABLE`, `MODAL`, etc.). Sin `PAGE` la vista no tiene punto de inicio.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `title` | string | No | — | Título principal de la página (encabezado). |
| `description` | string | No | — | Texto secundario debajo del título. |

> El backend solo exige que `properties` exista como objeto (`PAGE` no tiene campos obligatorios).

## Valores aceptados

No aplica (solo propiedades libres `title`/`description`).

## Ejemplos

### Básico

```json
{
  "id": "users-page-root",
  "type": "PAGE",
  "properties": {
    "title": "Usuarios",
    "description": "Gestiona los usuarios de la plataforma."
  },
  "children": []
}
```

### Con hijos (estructura real de una vista)

```json
{
  "id": "users-page-root",
  "type": "PAGE",
  "properties": { "title": "Usuarios", "description": "Gestiona los usuarios de la plataforma." },
  "children": [
    { "id": "users-create-btn", "type": "BUTTON", "properties": { "label": "Nuevo usuario", "variant": "primary", "icon": "fa-solid fa-plus" } },
    { "id": "users-table", "type": "TABLE", "properties": { "columns": [ { "key": "id", "label": "ID" } ] } }
  ]
}
```

## Notas

- Debe ser exactamente **un** nodo `PAGE` y debe ocupar el campo `layout` de la configuración de la vista.
- Los hijos se renderizan en orden; los `MODAL`/`CONFIRM_MODAL` suelen declararse al final (se ocultan hasta que una acción los abre con `OPEN_MODAL`).
