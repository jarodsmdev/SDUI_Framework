# Tipos de datos registrados

> Contratos de datos del sistema: la capa SDUI (JSON de vistas, acciones y datasources) y la capa de negocio (modelos `users`, `products`, `orders`).

**[← Índice: Referencia](../../README.md#referencia)**

## Qué es y para qué sirve

Este documento reúne todos los tipos de datos registrados en la plataforma y dónde viven:

- **Capa SDUI** — tipos del JSON que viaja entre backend y frontend: `ViewConfiguration`, `UiNode`, `ActionDefinition`, `DataSourceDefinition`. Existen como *interfaces TypeScript* (`frontend/src/types/sdui.ts`), como *esquemas Zod* (`frontend/src/schemas/view.schema.ts`) y como *records Java* (`core/domain/configuration/`).
- **Capa de negocio** — modelos de los módulos registrados (`User`, `Product`, `Order`): clases Java sin JPA en `modules/*/domain/`, con su endpoint REST y sus enums.

Mantener sincronizados estos tres lados (Java, TS, Zod) es obligatorio: si se agrega un campo, se agrega en los tres.

## Propiedades

### Capa SDUI

#### `ViewConfiguration` — configuración publicada de una vista

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `viewId` | string | **Sí** | Identificador lógico de la vista (p. ej. `users-page`). |
| `title` | string | No | Título mostrado en el header. |
| `schemaVersion` | string | **Sí** | Versión del contrato SDUI (PoC: `"1.0"`). |
| `configurationVersion` | integer | No | Versión de publicación (incrementa al republicar). |
| `layout` | `UiNode` | **Sí** | Árbol de componentes (raíz = `PAGE`). |

#### `UiNode` — nodo del árbol de componentes

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `id` | string | **Sí** | Identificador único dentro de la vista. |
| `type` | string | **Sí** | Tipo registrado en el catálogo (`INPUT`, `TABLE`, ...). |
| `properties` | object | No | Propiedades libres del componente (validadas por su `validateProps`). |
| `children` | `UiNode[]` | No | Hijos (recursivo; solo contenedores). |
| `action` | `ActionDefinition` | No | Acción declarada del nodo. |
| `dataSource` | `DataSourceDefinition` | No | Fuente de datos del nodo (p. ej. `TABLE`). |

#### `ActionDefinition` — acción controlada

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `type` | enum | **Sí** | Ver [Valores aceptados](#valores-aceptados). |
| `operationId` | string | No | Identificador lógico de la operación (p. ej. `users.save`). |
| `endpoint` | string | No | Ruta REST (admite `{id}` resuelto con la fila activa). |
| `method` | string | No | Método HTTP de la acción `API`. |
| `targetViewId` | string | No | Destino de `NAVIGATE`. |
| `targetId` | string | No | Destino de `OPEN_MODAL` / `CLOSE_MODAL`. |
| `payload` | object | No | Cuerpo adicional para `API`. |
| `confirm` | string | No | Mensaje de confirmación (reservado). |
| `successMessage` | string | No | Texto del toast de éxito (si falta, genérico por método). |

#### `DataSourceDefinition` — fuente de datos

| Campo | Tipo | Requerido | Descripción |
|---|---|---|---|
| `endpoint` | string | **Sí** | Ruta GET (p. ej. `/api/v1/users`). |
| `method` | string | No | Método HTTP (default `GET`). |
| `id` | string | No | Identificador lógico. |

#### `UiConfigurationRecord` — fila de `ui_configurations` (BD)

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Long | Clave interna. |
| `viewId` | string | Vista dueña. |
| `module` | string | Módulo dueño (`users`/`products`/`orders`/`admin`). |
| `schemaVersion` | string | Contrato SDUI. |
| `configurationVersion` | integer | Versión de publicación. |
| `configuration` | string | JSON de la vista (texto). |
| `status` | string | Estado de publicación (PoC: siempre `PUBLISHED`). |
| `source` | string | Origen: `SEED` (del seed) o `ADMIN` (editado por UI). |
| `createdAt` / `updatedAt` | LocalDateTime | Auditoría. |

### Capa de negocio

#### `User` — módulo `users`

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Long | Autogenerado. |
| `firstName` | string | Nombre (requerido). |
| `lastName` | string | Apellido (requerido). |
| `email` | string | Correo (requerido, único en negocio). |
| `active` | boolean | Usuario activo. |
| `createdAt` | LocalDate | Fecha de alta. |
| `role` | enum `UserRole` | Rol del usuario. |
| `password` | string | Solo en alta/edición; **nunca** en la respuesta. |

> Respuesta (`UserResponse`): `id, firstName, lastName, email, active, createdAt, role` — sin `password`.

#### `Product` — módulo `products`

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Long | Autogenerado. |
| `name` | string | Nombre (requerido). |
| `description` | string | Descripción. |
| `price` | BigDecimal | Precio. |
| `stock` | integer | Stock. |

> `Product` no tiene relación con `User`.

#### `Order` — módulo `orders`

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | Long | Autogenerado. |
| `orderNumber` | string | Número de orden (p. ej. `ORD-001`). |
| `orderDate` | LocalDateTime | Fecha de la orden. |
| `status` | string | Estado (ver valores aceptados). |
| `total` | BigDecimal | Total. |
| `userId` | Long | Usuario dueño (relación 1..*). |
| `productIds` | List&lt;Long&gt; | Productos (relación *..* vía `order_products`). |

## Valores aceptados

| Tipo | Valores |
|---|---|
| `ActionDefinition.type` (`ActionType`) | `API` · `NAVIGATE` · `OPEN_MODAL` · `CLOSE_MODAL` · `REFRESH_DATA` · `COPY_CONFIG` · `DOWNLOAD_CONFIG` |
| `method` (acciones y datasource) | `GET` · `POST` · `PUT` · `PATCH` · `DELETE` |
| `schemaVersion` (PoC) | `"1.0"` |
| `UiConfigurationRecord.status` (PoC) | `PUBLISHED` |
| `UiConfigurationRecord.source` | `SEED` · `ADMIN` |
| `UserRole` | `ADMIN` · `USER` · `SUPER_ADMIN` |
| `Order.status` (opciones de la vista) | `PENDING` · `APPROVED` · `CLOSED` |

## Ejemplos

### `ViewConfiguration` completa

```json
{
  "viewId": "users-page",
  "title": "Gestión de usuarios",
  "schemaVersion": "1.0",
  "configurationVersion": 1,
  "layout": {
    "id": "users-page-root",
    "type": "PAGE",
    "properties": { "title": "Usuarios", "description": "Gestiona los usuarios de la plataforma." },
    "children": [
      {
        "id": "users-create-btn",
        "type": "BUTTON",
        "properties": { "label": "Nuevo usuario", "variant": "primary", "icon": "fa-solid fa-plus" },
        "action": { "type": "OPEN_MODAL", "targetId": "users-create-modal" }
      }
    ]
  }
}
```

### Acción API con `{id}` y mensaje propio

```json
{
  "type": "API",
  "operationId": "users.delete",
  "endpoint": "/api/v1/users/{id}",
  "method": "DELETE",
  "successMessage": "Usuario eliminado."
}
```

### Payload de negocio (POST `/api/v1/users`)

```json
{
  "firstName": "Ada",
  "lastName": "Lovelace",
  "email": "ada@ejemplo.com",
  "role": "ADMIN",
  "active": true,
  "createdAt": "2026-01-15",
  "password": "secreto123"
}
```

### Respuesta (`UserResponse` — sin `password`)

```json
{
  "id": 1,
  "firstName": "Ada",
  "lastName": "Lovelace",
  "email": "ada@ejemplo.com",
  "active": true,
  "createdAt": "2026-01-15",
  "role": "ADMIN"
}
```

## Notas

- **Archivos de contrato**: TS → `frontend/src/types/sdui.ts`; Zod → `frontend/src/schemas/view.schema.ts` (`viewConfigurationSchema`, validada antes de renderizar); Java → `core/domain/configuration/{ViewConfiguration,UiNode,ActionDefinition,DataSourceDefinition,UiConfigurationRecord}.java`.
- **Endpoints de negocio** (CRUD controlado): `GET/POST /api/v1/{users|products|orders}` y `PUT/DELETE /api/v1/{users|products|orders}/{id}`.
- **Dominio sin JPA**: los modelos de `modules/*/domain/` son clases Lombok normales; la persistencia vive en entidades JPA separadas (adaptador).
- **Actualización en conjunto**: al agregar un campo o una acción, actualizar Java + `sdui.ts` + `view.schema.ts` + esta documentación; el `AGENTS.md` exige mantenerlos sincronizados.
- Los `properties` de cada componente son mapas libres en el contrato base: sus campos concretos están documentados en [Componentes SDUI](../../README.md#componentes-sdui).
- **Fechas y horas**: en el contrato van en ISO (`LocalDate` → `2026-12-26`, `LocalDateTime` → `2026-12-26T15:30:00`); el frontend las **muestra con el formato del sistema** (locale + zona horaria del navegador) mediante `Intl.DateTimeFormat` (`frontend/src/components/core/datetime.ts`, usado por `TABLE`), y los campos `DATE`/`DATETIME` se editan con inputs nativos que ya usan el formato local.
