# SELECT

> Lista de opciones: estática (declarada en el JSON) o remota (cargada desde un endpoint), simple o múltiple.

**[← Índice de componentes](../../README.md#componentes-sdui)**

## Qué es y para qué sirve

`SELECT` presenta un desplegable de opciones. Las opciones pueden venir de dos formas (obligatorio declarar al menos una):

1. **Estáticas** — `options` en el JSON (ideal para enums cortos: roles, estados).
2. **Remotas** — `dataSource.endpoint`: el frontend hace `GET` al endpoint y arma las opciones con `valueField` + (`labelTemplate` | `labelField`).

Con `multiple: true` permite seleccionar varios valores (el valor es un **array**).

## Propiedades

| Propiedad | Tipo | Requerido | Default | Descripción |
|---|---|---|---|---|
| `name` | string | **Sí** | — | Clave del valor en el formulario. |
| `label` | string | **Sí** | — | Etiqueta visible. |
| `options` | array | **Sí*** | — | Opciones estáticas: `[{ "label": "...", "value": "..." }]`. |
| `dataSource` | object | **Sí*** | — | Fuente remota (ver Valores aceptados). |
| `multiple` | boolean | No | `false` | Selección múltiple (valor = array). |
| `required` | boolean | No | `false` | Obligatorio. |
| `defaultValue` | string \| string[] | No | `""` / `[]` | Valor inicial. |

> \* El backend exige **`options` no vacío o `dataSource.endpoint`**: sin ninguno de los dos, la configuración se rechaza.

## Valores aceptados

`dataSource`:

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `endpoint` | string | **Sí** | Ruta GET (p. ej. `/api/v1/users`). |
| `valueField` | string | **Sí** | Clave del objeto usado como `value` (p. ej. `id`). |
| `labelTemplate` | string | No | Plantilla de etiqueta con `{campo}` (p. ej. `"{firstName} {lastName} ({email})"`). Tiene prioridad sobre `labelField`. |
| `labelField` | string | No | Clave del objeto usada como etiqueta (por defecto igual que `valueField`). |

## Ejemplos

### Básico — opciones estáticas

```json
{
  "id": "role",
  "type": "SELECT",
  "properties": {
    "name": "role",
    "label": "Rol",
    "required": true,
    "options": [
      { "label": "Administrador", "value": "ADMIN" },
      { "label": "Usuario", "value": "USER" },
      { "label": "Super Administrador", "value": "SUPER_ADMIN" }
    ]
  }
}
```

### Remoto — usuarios con etiqueta compuesta

```json
{
  "id": "userId",
  "type": "SELECT",
  "properties": {
    "name": "userId",
    "label": "Usuario",
    "required": true,
    "dataSource": {
      "endpoint": "/api/v1/users",
      "valueField": "id",
      "labelTemplate": "{firstName} {lastName} ({email})"
    }
  }
}
```

### Múltiple — productos

```json
{
  "id": "productIds",
  "type": "SELECT",
  "properties": {
    "name": "productIds",
    "label": "Productos",
    "multiple": true,
    "required": true,
    "dataSource": { "endpoint": "/api/v1/products", "valueField": "id", "labelField": "name" }
  }
}
```

## Notas

- Las opciones **no** provienen de enums del backend: se declaran en el JSON de la vista (p. ej. el rol lista `ADMIN`/`USER`/`SUPER_ADMIN` porque el seed lo declara en `users-page`).
- Si el endpoint remoto falla, el desplegable queda vacío (muestra "Seleccione una opción"); en `multiple` muestra "Cargando opciones…" mientras carga.
- En `multiple` el valor es un array de strings; al editar, el `FORM` lo precarga desde la fila activa.
