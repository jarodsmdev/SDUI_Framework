# DROPDOWN

> Menú desplegable reutilizable: un botón trigger que abre una lista de acciones con separadores.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`DROPDOWN` renderiza un trigger (etiqueta e icono) que al hacer clic despliega una lista de ítems; cada ítem puede disparar una `action`. Es el mismo componente que usa `TABLE` cuando declara `dropdownMenu: true` (ahí el trigger es el ícono de puntos de la fila). El menú se posiciona con `fixed` respecto al viewport: no lo recorta el `overflow` de la tabla, se voltea hacia arriba si no cabe abajo y cierra con click fuera, scroll o resize.

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `items` | array | **Sí** | — | Ítems del menú (no vacío). |
| `label` | string | No | — | Texto del trigger (si no, solo ícono). |
| `icon` | string | No | — | Clase FA del trigger. |
| `feedback` | string | No | `both` | Feedback de clic del trigger (`both` \| `press` \| `ripple` \| `pulse` \| `none`). |

## Valores aceptados

`items[]` — un ítem es **uno** de:

**Ítem de acción:**

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `label` | string | **Sí** | Texto del ítem. |
| `icon` | string | No | Clase FA a la izquierda. |
| `variant` | string | No | `danger` \| `primary` \| otro (neutro). |
| `feedback` | string | No | Feedback de clic del ítem (`both` \| `press` \| `ripple` \| `pulse` \| `none`). |
| `action` | object | No | Acción a ejecutar (payload = fila activa si viene de `TABLE`). |

**Separador:**

| Campo | Tipo | Descripción |
|---|---|---|
| `separator` | boolean | `{ "separator": true }` — línea divisoria (sin `label`). |

## Ejemplos

### Básico

```json
{
  "id": "export-menu",
  "type": "DROPDOWN",
  "properties": {
    "label": "Exportar",
    "icon": "fa-solid fa-file-export",
    "items": [
      { "label": "Como CSV", "icon": "fa-solid fa-file-csv", "action": { "type": "API", "operationId": "export.csv", "endpoint": "/api/v1/users/export.csv", "method": "GET" } },
      { "separator": true },
      { "label": "Como JSON", "icon": "fa-solid fa-file-code", "action": { "type": "API", "operationId": "export.json", "endpoint": "/api/v1/users/export.json", "method": "GET" } }
    ]
  }
}
```

### Con ítem destructivo

```json
{
  "id": "row-menu",
  "type": "DROPDOWN",
  "properties": {
    "icon": "fa-solid fa-ellipsis-vertical",
    "items": [
      { "label": "Editar", "icon": "fa-solid fa-pen", "action": { "type": "OPEN_MODAL", "targetId": "users-create-modal" } },
      { "separator": true },
      { "label": "Eliminar", "icon": "fa-solid fa-trash", "variant": "danger", "action": { "type": "OPEN_MODAL", "targetId": "users-delete-modal" } }
    ]
  }
}
```

## Notas

- El backend valida: `items` obligatorio y no vacío; cada ítem debe ser objeto con `label` (salvo los `separator: true`).
- Los ítems y el trigger usan cursor de mano; el separador no.
- Trigger e ítems aplican el feedback de clic por defecto (`both`): se puede apagar o ajustar por ítem con `feedback` y en el trigger con `properties.feedback` (ver [BUTTON](button.md#valores-aceptados)).
- En `TABLE` con `dropdownMenu: true` no se necesita un nodo `DROPDOWN`: la tabla reutiliza internamente el menú con sus `rowActions` (incluidos separadores `{ "separator": true }`).
- Las acciones se resuelven con el mismo `ActionExecutor` controlado que el resto (sin ejecución de código arbitrario).
