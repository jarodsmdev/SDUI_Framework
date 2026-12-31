# Documento Técnico — SDUI Platform Framework

## 1. Resumen

**Proyecto:** SDUI Platform Framework  
**Tipo:** Framework genérico Server-Driven UI (PoC)  
**Objetivo técnico:** Proveer un motor SDUI agnóstico al dominio que permita definir pantallas mediante JSON declarativo persistido en BD, validado en backend y renderizado en frontend por registries, con módulos de negocio desacoplados.

Este documento define las tecnologías, decisiones técnicas y el estado definitivo acordado en el PoC. La arquitectura objetivo detallada se complementa con `AGENTS.md`. La documentación está **modularizada** e indexada en el `README` (`## Componentes SDUI`, `## Plataforma (GUI)`, `## Referencia`): cada componente, pieza de la shell y convención vive en su propio archivo bajo `docs/components/`, `docs/gui/` y `docs/referencia/`.

## 2. Alcance técnico del PoC (implementado)

- Backend Java 17 + Spring Boot 4.0.11 (Maven, módulo único con arquitectura MVC por funcionalidades).
- Frontend React + TypeScript (Vite) con renderizado dinámico por JSON.
- Core SDUI sin lógica de negocio de usuarios/productos/órdenes.
- Catálogo backend de componentes SDUI (contratos/propiedades/validadores).
- Configuraciones UI JSON en BD (`ui_configurations`) detrás de puerto.
- Módulos demo: `users`, `products`, `orders`.
- CRUD real por módulo (crear/editar/eliminar/listar) con formularios modales y refresco de tabla.
- Vista admin `admin-configs-page` para gestionar las configuraciones JSON de las vistas (listar/filtrar, crear, editar, clonar, copiar, descargar, eliminar, importar desde archivo/pegado con validación previa).
- Validación: validación estructural/semántica de config en BE + Zod en FE.
- Documentación modular en `docs/` (componentes, GUI, referencia) con índice en el `README` y estándar común por documento.

## 3. Stack tecnológico

### 3.1 Backend

| Tecnología | Versión/estado real | Uso | Notas |
|---|---|---|---|
| Java | 17 (LTS) | Lenguaje base | `maven.compiler.release=17`. |
| Spring Boot | 4.0.11 | Framework de aplicación | Parent en `backend/pom.xml`. |
| Maven | 3.9+ (wrapper) | Build | Módulo único (`com.lbriones:sui`); objetivo futuro multi-módulo. |
| Spring Web MVC | Boot starter | API REST | Controllers SDUI/módulos. |
| Spring Data JPA | Boot starter | Persistencia adaptador | Implementa puertos; entidades separadas del dominio. |
| Hibernate | Gestionado por Boot | ORM | Configuración de esquema vía `application.properties` (placeholders `${DB_*}` desde `.env`, no hardcodear secretos). |
| MySQL Connector/J | Runtime | BD | BD MySQL configurada por el usuario. |
| Jakarta Validation | Boot starter | Validación de entrada | DTOs request. |
| Lombok | Boot managed | Boilerplate | Optional + annotation processor. |
| Jackson (Boot) | Boot managed | JSON | Configs UI y payloads API. |
| SLF4J + Logback | Boot managed | Logging | Base. |
| Test slices | Boot test starters | Tests | `webmvc-test`, `data-jpa-test`. |

**No usado actualmente (evolución):** H2, Flyway, NetworkNT JSON Schema, Springdoc OpenAPI, MapStruct, `/api/v1/data/{model}` genérico.

### 3.2 Frontend

| Tecnología | Versión real | Uso |
|---|---|---|
| React | 19.x | UI |
| TypeScript | ~7.x (strict) | Tipado (`strict`, `noImplicitAny`, no unused). |
| Vite | 8.x | Build/dev server |
| Tailwind CSS | 4.x (`@tailwindcss/vite`) | Estilos utilitarios; tokens/semántica en componentes. |
| Font Awesome | 6.x (CDN) | Iconos por clase semántica en config. |
| React Router | 7.x | Dependencia instalada (navegación simple por estado en PoC). |
| Axios | 1.x | Cliente HTTP centralizado (`src/api/http.ts`). |
| Zod | 4.x | Validación runtime de config UI. |
| oxlint | 1.x | Lint. |

## 4. Arquitectura técnica (implementada)

### 4.1 Estilo

- Monolito modular con **MVC por funcionalidades (features)**: cada feature sigue `Controller → Service → DAO → Repository → Entity`, con `model`/`dto`/`mapper` separados del modelo JPA.
- `common/` concentra lo transversal (CORS, ProblemDetail, `PageResponse`).
- El core (`core/domain`, `core/ports`, `core/component`, `core/configuration`) no importa modelos de negocio concretos.

### 4.2 Estructura real

```text
backend/src/main/java/com/lbriones/sui/
├── common/
│   ├── config/                  (CorsConfig)
│   ├── exception/               (GlobalExceptionHandler, BusinessException, ResourceNotFoundException — ProblemDetail)
│   └── response/                (PageResponse)
├── core/
│   ├── domain/                  (ViewConfiguration, UiNode, ActionDefinition, DataSourceDefinition, UiConfigurationRecord, PagedResult, validation/*)
│   ├── ports/                   (SduiComponent, UiConfigurationPort)
│   ├── component/               (ComponentRegistry — descubre componentes vía Spring DI)
│   └── configuration/           (feature de configuración UI)
│       ├── controller/          (UiViewController, UiConfigurationAdminController)
│       ├── service/             (UiConfigurationService, UiConfigurationAdminService)
│       ├── validator/           (ConfigurationValidationService)
│       ├── dao/                 (UiConfigurationDao implements UiConfigurationPort)
│       ├── repository/          (UiConfigurationJpaRepository)
│       ├── entity/              (UiConfigurationEntity — columna source)
│       ├── dto/                 (Save/Clone/Import/Response)
│       └── seed/                (UiSeedConfig — seed de 5 vistas)
├── components/                  (button, checkbox, confirmmodal, dropdown, form, input, layout, listbox, modal, navbar, navitem, page, pagination, progressbar, select, table, text, textarea)
└── modules/{users,products,orders}/   (misma estructura por feature)
    ├── controller/              (solo HTTP)
    ├── service/                 (@Transactional + lógica de negocio)
    ├── dao/                     (acceso a persistencia)
    ├── repository/              (Spring Data JPA)
    ├── entity/                  (JPA separada del modelo)
    ├── model/                   (POJOs sin JPA)
    ├── dto/                     (requests/responses)
    ├── mapper/                  (MapStruct)
    └── validator/               (users)
```

```text
frontend/src/
├── actions/             (messages.ts: successMessage por método + serverErrorMessage)
├── api/                 (http.ts, views.ts)
├── components/
│   ├── core/            (Button, Checkbox, ConfirmModal, Dropdown, Form, Input, Layout, Listbox, Modal, Navbar, NavItem, Page, ProgressBar, Select, Table, Text, Textarea, SduiContext, FormContext, navTargets, …)
│   ├── registry/        (componentRegistry.ts)
│   └── DynamicRenderer/ (DynamicRenderer.tsx, acepta `content` para el slot del NAVBAR)
├── schemas/             (view.schema.ts)
├── types/               (sdui.ts)
└── App.tsx              (fetch de la vista navbar + vista activa, tema, sidebar, toasts, executeAction)
```

## 5. Contratos SDUI (definitivos del PoC)

### 5.1 Configuración de vista

```json
{
  "viewId": "users-page",
  "title": "Gestión de usuarios",
  "schemaVersion": "1.0",
  "configurationVersion": 1,
  "layout": { "id": "root", "type": "PAGE", "properties": {}, "children": [] }
}
```

### 5.2 Nodo UI

- Campos: `id`, `type`, `properties?`, `children?`, `action?`, `dataSource?`.
- `id` único por vista (validado en backend).
- `type` debe estar registrado en `ComponentRegistry`.
- Sin HTML/JS/código ejecutable.

### 5.3 ActionDefinition

```json
{ "type": "API|OPEN_MODAL|CLOSE_MODAL|REFRESH_DATA|NAVIGATE|COPY_CONFIG|DOWNLOAD_CONFIG", "endpoint": "...", "method": "POST", "targetId": "modal-id", "confirm": "...", "successMessage": "..." }
```

- `OPEN_MODAL` / `CLOSE_MODAL`: usan `targetId`.
- `API`: usa `endpoint`/`method`; soporta `{id}` resuelto con la fila activa; `confirm` opcional; `successMessage` opcional (si falta, el frontend muestra un mensaje genérico por método: creado/actualizado/eliminado). Con cualquier 2xx muestra toast de éxito; si falla (status no-2xx o red), toast de error con el detalle del servidor.
- `REFRESH_DATA`: recarga tablas.
- `NAVIGATE`: cambia vista por `targetViewId`.
- `COPY_CONFIG`: copia `row.configuration` (JSON string) al portapapeles; `DOWNLOAD_CONFIG` lo descarga como `{viewId}.json`; ambas usan la fila como payload y muestran un toast.

### 5.4 DataSourceDefinition

```json
{ "id": "users", "endpoint": "/api/v1/users", "method": "GET" }
```

### 5.5 Componentes registrados

> **Documentación modular:** el detalle de cada componente (qué es, propiedades, valores aceptados y ejemplos) vive en [`docs/components/`](components/page.md); el índice con enlaces está en el [README](../README.md#componentes-sdui).

`PAGE`, `LAYOUT`, `TEXT`, `BUTTON`, `INPUT`, `TEXTAREA`, `SELECT`, `LISTBOX`, `CHECKBOX`, `TABLE`, `FORM`, `MODAL`, `CONFIRM_MODAL`, `DROPDOWN`, `PROGRESS_BAR`, `NAVBAR`, `NAV_ITEM`, `PAGINATION`.

- `LAYOUT`: contenedor flex genérico (`direction` `ROW|COLUMN`, `gap` `NONE|SMALL|MEDIUM|LARGE|XLARGE`, `align`, `justify`, `wrap`, `stackOnMobile`); renderiza los hijos sin divs extra (el `gap` aplica entre componentes reales); dentro de un `FORM` ocupa `md:col-span-2`.
- `LISTBOX`: selector múltiple tipo lista (alternativa a `SELECT.multiple`): opciones estáticas o remotas (`dataSource` como `SELECT`), `searchable` (filtro client-side), `clearable`, `max`/`min` (el máximo inactiva las opciones restantes; el mínimo se valida en el submit), `emptyMessage`, `helpText`, `disabled`; valor = array de strings (coerción numérica igual que `SELECT multiple`); errores (`required`/`min`/`max`) bajo el control; `role="listbox"` con opciones como botones enfocables.
- `PROGRESS_BAR`: barra de progreso con `value`/`max` (porcentaje recortado 0–100), `direction` (`LEFT_TO_RIGHT|RIGHT_TO_LEFT`), `size` (`SMALL|MEDIUM|LARGE`), `variant` (`PRIMARY|SUCCESS|DANGER|WARNING`), `label`, `showPercentage` (default `true`), `animated`, `indeterminate` (bucle animado, oculta porcentaje); `role="progressbar"` con aria; lógica pura en `progress.ts` (testeada con vitest).
- `NAVBAR`: shell de navegación construido desde la vista `navbar` (no hay marcado quemado en React): sidebar con marca (`brandIcon`/`brandTitle`/`brandSubtitle`), encabezado de secciones (`sectionLabel`, cadena vacía lo oculta), colapso (`collapsible`), tarjeta de pie (`footerTitle`/`footerDescription`) y header sticky con breadcrumb (`breadcrumbRoot`), `h1` (título de la vista cargada), selector móvil (`mobileNav`) y toggle de tema (`themeToggle`); todos los booleans default `true`. Exige al menos un hijo y **solo** hijos `NAV_ITEM` (regla validada en backend con el método `default validateChildren` de `SduiComponent`). El `App` lo carga con `GET /api/v1/ui/views/navbar`, lo valida con Zod y lo renderiza con `DynamicRenderer`, inyectando la tarjeta de la vista activa en su slot `content`.
- `NAV_ITEM`: hijo del `NAVBAR` con `label`, `icon` y `targetViewId` (todos obligatorios); al clic ejecuta `NAVIGATE` y se resalta cuando `targetViewId` coincide con el `viewId` activo del contexto; el selector móvil del header se deriva de los mismos hijos.
- `PAGINATION`: paginación visual (1-based) sin HTTP propio; `targetId` liga al `TABLE` con el mismo id a través del estado `pagination` del `SduiContext` (server-side: `?page=<p-1>&size=<s>`); props `currentPage`/`totalPages`/`totalItems`/`pageSize` (defaults 1/0/0/10), `showFirstLast`/`showPreviousNext`/`showPageNumbers`/`showResultsInfo` (default `true`), `pageSizeOptions` (enteros ≥ 1, vacío = sin selector), `disabled` (default `false`); ventana `1 · actual-1 · actual · actual+1 · última` con `…` para huecos ≥ 2 (hueco de 1 → número), actual con `aria-current="page"`, botones deshabilitados en extremos, info "Mostrando X-Y de Z resultados", compacto "Página X de Y" bajo `sm`; lógica pura en `pagination.ts` (`computeTotalPages`, `pageWindow`, `clampPage`, `resultsRange`, `initialPaginationState` — testeada con vitest); sin `targetId` usa estado local; `action` opcional se ejecuta con `{page, pageSize, targetId}` tras cada cambio.

- `SELECT`: opciones estáticas (`options`) o remotas por `properties.dataSource` (`endpoint`, `valueField`, `labelField|labelTemplate`); soporta `multiple`. Las opciones provienen del JSON de la vista (no de enums del backend): p. ej. el rol de usuario lista `ADMIN`/`USER`/`SUPER_ADMIN` porque el seed lo declara en `users-page`.
- `TABLE`: `columns`, `dataSource`, `rowActions[]` (`label`, `icon`, `variant`, `action`); `dropdownMenu?` (renderiza `rowActions` como menú desplegable por fila), `filterable?` (filtro client-side con botón `×` para limpiar), `sortable?` (default `false`; orden client-side por clic en cabecera, ciclo asc → desc → sin orden, números numéricos, textos `localeCompare("es", {numeric})`, nulls siempre al final, indicador `fa-sort*` + `aria-sort`, lógica pura en `tableOrder.ts` testeada con vitest), `columnReorder?` (default `false`; reorden de columnas arrastrando las cabeceras con HTML5 drag & drop nativo, resaltado del destino, orden solo visual/sesión, columna de acciones fija), fechas/horas ISO → `formatDateTime` de `frontend/src/components/core/datetime.ts` (locale + zona del sistema vía `Intl.DateTimeFormat`, `dateStyle: medium` + `timeStyle: short` si incluye hora, sin corrimiento UTC en fechas puras, el filtro busca también el texto formateado), `rowClick?` (acción ejecutada al hacer clic en cualquier celda de la fila; el clic en la celda de acciones no la dispara); cadenas >80 chars se truncan con `title`.
- `MODAL`: `title`, `editTitle?`, `description?`, `icon?`; cierre por X/Cancelar/Esc (sin cierre por click fuera).
- `CONFIRM_MODAL`: `title` (obligatorio), `icon?`, `description?`, `confirmLabel?`, `cancelLabel?`, `variant?` (`danger|primary`); `children` arbitrarios (INPUT/CHECKBOX/TEXT/BUTTON…) con `FormContext`; `action` se ejecuta al confirmar; sin cierre por backdrop ni Esc. Encabezado con icono + título centrados verticalmente; la descripción se muestra **entre las dos líneas** (debajo del separador del título y encima de los botones). **Confirmación por palabra**: `confirmationMode: "REQUIRE_TEXT"` (+ `requiredText` obligatorio, `inputLabel?`, `caseSensitive?` default `false`) agrega un campo de texto entre el contenido y los botones; Confirmar queda deshabilitado hasta que el texto (recortado, mayúsculas según `caseSensitive`) coincida; borde verde ✓/rojo ✗, error `El texto no coincide.`, `Enter` no ejecuta la acción y el texto se limpia al reabrir; lógica pura en `confirmText.ts`.
- `FORM`: `submitLabel`, `action` API; en edición usa fila activa del contexto (`PUT /{id}`), en alta `POST`; si el `endpoint` contiene `{id}` se resuelve con la fila activa y se respeta el `method` declarado (usado por clonar); bloquea el submit si hay campos obligatorios vacíos o errores de validación; muestra el `detail`/`errors` del `ProblemDetail` devuelto por el backend; **tras guardar/aplicar notifica `notifyUiConfigSaved(viewId)`** con el `viewId` de la respuesta, de modo que si coincide con la vista actual o con `navbar` se recargan en silencio (los cambios se ven sin navegar ni recargar); al precargar formatea los `TEXTAREA` con `formatToggle` según el valor inicial del switch; `applyLabel?` agrega un botón **Aplicar** que valida y envía igual que Guardar pero **sin cerrar el modal**: reformatea los `TEXTAREA` con `formatToggle` a pretty, activa su switch, refresca datos y lo notifica solo con el toast (sin banner en el modal); el `CHECKBOX` con `variant: "switch"` ocupa una columna simple (para ir a la derecha de otro campo) y el resto de `CHECKBOX` mantienen ancho completo.
- `TEXTAREA`: `name`, `label` (obligatorios), `rows?`, `placeholder?`, `readOnly?`, `formatToggle?`; con `json: true` valida en **cada cambio** (`JSON.parse` + Zod `viewConfigurationSchema` cuando `jsonSchema: "view"`) y en submit; el mensaje de error muestra un ícono `×` al inicio; muestra **numeración de líneas** (lectura y edición) sincronizada con el scroll y **marca en el gutter la línea del error** con un ícono `×` (sintaxis → `position`/`line` del parser o última línea; estructura Zod → clave inicial del `path`; sin línea determinable → línea 1); **barra de estado** debajo del textarea (solo `json`) con botón de búsqueda e indicador **`Ln x, Col y`** de la posición del cursor; **widget de búsqueda flotante** (esquina superior derecha): input + `↑`/`↓` para recorrer coincidencias (contador `i/n`), `Enter` siguiente / `Shift+Enter` anterior, `Esc` cierra; al navegar el textarea toma foco y la coincidencia queda **seleccionada visible** y centrada en el scroll (si el foco sigue en el textarea y la selección coincide con la coincidencia actual, `Enter` avanza en vez de insertar salto); funciona en lectura y edición; `readOnly` toma el valor de `activeRow` fuera de un `FORM` (modal de vista) y, si es `json`, muestra switch **Mostrar JSON** con textos de estado configurables (`onLabel?`/`offLabel?`, p. ej. `FORMATTED`/`RAW`); `formatToggle` = nombre de campo booleano que reformatea el valor (pretty/minified) al cambiar el switch en formularios (revalida y reubica la línea de error); fondos con `dark:` en todas las variantes (normal/error/solo lectura).
- `DROPDOWN`: `items[]` (`label` obligatorio salvo `{ "separator": true }`, `icon?`, `variant?`, `action`); menú desplegable reutilizable (`DropdownMenu`) con separadores y sombra destacada (`shadow-2xl` + `ring`); se posiciona con `fixed` respecto al viewport (escapa del `overflow` de la tabla, no hace crecer la tabla), se voltea hacia arriba si no cabe abajo, se ajusta al margen del viewport, cierra con click fuera y **se reposiciona con scroll/resize** (en vez de cerrar, para que un scroll lateral del contenedor al abrir el menú no lo cierre).
- `CHECKBOX`: `variant: "switch"` renderiza un switch (on/off) con texto de estado e icono **configurables desde el JSON** (`onLabel?`, `offLabel?` por estado, `icon?` = identificador FA); sin texto ni icono quemados: si no se declaran, solo se muestra el switch.
- `BUTTON`: `label`, `variant`, `icon`, `action`.
- `INPUT` + indicador de reglas: además de sus propiedades básicas, acepta `indicator` (`type: "RULE_PROGRESS"`, `rules[]` no vacíos con `label`/`pattern`, `showProgressBar`/`showPercentage`/`showRules`, `segments` 1–50, `requireAllRules`); la evaluación vive en `rules.ts` (puro, testead) y la visual en `RuleIndicator` (segmentos coloreados + lista ✓/✗, sin log del valor); con `requireAllRules` el `FORM` bloquea el submit (`Debe cumplir todas las condiciones indicadas.`); el backend valida `rules` no vacías, patrones compilables con `java.util.regex.Pattern` y ≤ 200 caracteres; los errores de campo del INPUT se muestran bajo el campo con ícono.

## 6. Módulos y modelo de dominio

### 6.1 Dominio (sin JPA)

- `User(id, firstName, lastName, email, active, createdAt, role, password)`
- `Product(id, name, description, price, stock)` **sin relación con usuario**.
- `Order(id, orderNumber, orderDate, status, total, userId, productIds)`

### 6.2 Relaciones de persistencia (definitivas)

- **Usuario 1 — 0..*** Órdenes: `OrderEntity.user` `@ManyToOne(optional=false)` + `@JoinColumn(user_id)`.
- **Orden 1..* — *..*** Productos: `OrderEntity.products` `@ManyToMany` con tabla join `order_products(order_id, product_id)`.
- **Producto**: entidad independiente; no tiene FK a usuario.

### 6.3 Reglas

- Modelos de negocio (`modules/*/model`) sin anotaciones JPA; las entidades viven en `modules/*/entity`.
- El DAO de cada feature centraliza el acceso a persistencia y resuelve relaciones (p. ej. `OrderDAO` inyecta `UserJpaRepository`/`ProductJpaRepository`).
- Puertos del framework conservados como interfaces en `core/ports` (`UiConfigurationPort` la implementa `core/configuration/dao/UiConfigurationDao`).
- `UserResponse` no expone `password`.

## 7. API REST (actual)

Base: `/api/v1`

| Endpoint | Método | Propósito |
|---|---|---|
| `/ui/views/{viewId}` | GET | Config UI publicada/validada |
| `/ui/admin/configurations` | GET | Listar configuraciones (resumen + JSON) |
| `/ui/admin/configurations` | POST | Crear configuración (body: `module`, `configuration` = string JSON) |
| `/ui/admin/configurations/{id}` | PUT | Editar configuración en lugar (misma versión) |
| `/ui/admin/configurations/{id}` | DELETE | Eliminar configuración (404 si no existe) |
| `/ui/admin/configurations/{id}/clone` | POST | Clonar a otro `targetViewId` (body: `targetViewId`) |
| `/users` | GET/POST | Listar/crear usuarios |
| `/users/{id}` | PUT/DELETE | Editar/eliminar usuario |
| `/products` | GET/POST | Listar/crear productos |
| `/products/{id}` | PUT/DELETE | Editar/eliminar producto |
| `/orders` | GET/POST | Listar/crear órdenes |
| `/orders/{id}` | PUT/DELETE | Editar/eliminar orden |

- El admin parsea el string `configuration` con Jackson en el controller y valida con `ConfigurationValidationService` antes de persistir (errores → 400 `ProblemDetail` con `errors[]`).
- **Paginación server-side**: los GET de `/users`, `/products`, `/orders` y `/ui/admin/configurations` aceptan `?page=&size=` (`page` 0-based; clamp `page ≥ 0`, `1 ≤ size ≤ 100`, defaults 0/10) y responden `PageResponse { items, totalItems, totalPages, page, pageSize }`; **sin parámetros responden el array completo** (compatibilidad con las tablas no paginadas). Implementación: puertos con `PagedResult<T> findPage(page, size)` (`core/domain/model/PagedResult`) + `PageRequest.of(...)` en los adaptadores JPA.
- Errores: `ProblemDetail` (`ApiExceptionHandler`).
- CORS habilitado para frontend local.

## 8. Frontend: comportamiento definitivo

- `DynamicRenderer` recursivo resuelve por `componentRegistry`; componente desconocido => fallback visible; acepta `content` (ReactNode) que pasa al componente raíz — lo usa el `NAVBAR` para alojar la tarjeta de la vista activa.
- **Shell desde JSON**: `App.tsx` carga la vista `navbar` al arrancar (`GET /api/v1/ui/views/navbar` + Zod) y renderiza su layout con `DynamicRenderer`; si falla muestra pantalla de error con **Reintentar**, y mientras carga, pantalla de carga. La vista inicial activa es el `targetViewId` del primer `NAV_ITEM`; si no hay ninguno, el contenido muestra un aviso. No existe la constante `VIEWS` en React.
- `SduiContext` maneja `openModals`, `refreshKey`, `activeRow`, `executeAction`, `showToast(message, variant?)` (variantes `success`/`error`) y el estado de la shell: `viewId`, `viewTitle`, `theme`, `toggleTheme`, `sidebarCollapsed`, `toggleSidebar`; además `pagination` (mapa `targetId → {page, pageSize, totalItems}`) + `setPageState(targetId, patch)` y `notifyUiConfigSaved(savedViewId)`: al guardar una config UI desde el admin, si el `viewId` guardado es la vista actual (recarga silenciosa vía `getView`, sin pantalla de carga ni cierre de modales) o `navbar` (recarga el shell), los cambios se ven de inmediato sin navegar. El `App` siembra el mapa de paginación con `initialPaginationState(layout)` durante el render cuando cambia la vista (antes de montar el contenido), de modo que `TABLE` y `PAGINATION` comparten estado desde el primer render (un solo fetch).
- `Table` ejecuta `rowActions` pasando la fila como payload; se refresca por `refreshKey`.
- `Table`: booleanos se renderizan como ícono verde `fa-circle-check` (`true`) y rojo `fa-circle-xmark` (`false`); fechas/horas ISO se formatean con `datetime.ts` (`Intl.DateTimeFormat` con el locale y la zona del sistema) tanto en la celda como en el texto del filtro; **modo paginado** cuando existe `pagination[node.id]` en el contexto: agrega `?page=<p-1>&size=<s>` al `dataSource`, espera `PageResponse`, publica `totalItems` de vuelta al contexto y recarga al cambiar página/tamaño/`refreshKey`; si la respuesta es un array (endpoint sin paginación) degrada a cliente; `rowActions` pasan la fila como payload; con `dropdownMenu: true` usa `DropdownMenu` (cierra con click fuera, admite separadores; opciones y trigger con cursor de mano, separador sin cursor) y con `filterable: true` muestra filtro client-side (en modo paginado opera sobre la página cargada); `rowClick` abre la acción indicada (p. ej. ver la configuración) con un solo clic en la fila.
- `Form` precarga valores desde `activeRow` en edición; convierte tipos (number/datetime/multi-select) antes de enviar; valida obligatorios/JSON en submit; resuelve `{id}` en endpoints con template y muestra errores del servidor (`detail`/`errors`) **en el banner inline del modal** (no en toast); al guardar muestra toast de éxito. Con `applyLabel` declara un botón **Aplicar** que guarda sin cerrar el modal, formatea el JSON (pretty + switch) y lo notifica solo con el toast.
- `Modal` no cierra por backdrop; cierra por `X`, botón cancelar o `Esc`.
- `CONFIRM_MODAL` reemplaza `window.confirm` nativo: botones Eliminar de tabla abren el modal (fila activa como contexto), Confirmar ejecuta la `action` (p. ej. `DELETE /{id}`) y Cancelar/X cierran; errores se muestran dentro del modal.
- Acciones `API` resuelven `{id}` con la fila activa (`activeRow`); ya no existe `window.confirm`/alert nativo en ningún flujo. Al completarse muestran toast de éxito (`successMessage` de la acción o mensaje genérico por método); si fallan, toast de error con el detalle del servidor.
- `COPY_CONFIG` / `DOWNLOAD_CONFIG`: copian/descargan el JSON de la fila con toast de confirmación.
- Toast (regla de disparo): las peticiones usan Axios con `validateStatus` por defecto, por lo que **cualquier 2xx** (200, 201, 204…) resuelve y muestra toast de **éxito**; un status fuera de 2xx (4xx/5xx) o un error de red rechaza y muestra toast de **error** con el `detail`/`errors` del `ProblemDetail` del backend. El **texto de éxito** no depende del código: es `successMessage` de la acción si lo declara, si no un mensaje genérico por método (`POST` → creado, `PUT`/`PATCH` → actualizado, `DELETE` → eliminado). **Excepción**: los errores de un `Form` (Guardar/Aplicar) no van al toast sino al banner inline del modal (que queda abierto); el éxito del `Form` sí genera toast. Apariencia: abajo a la derecha, animación de entrada/salida (fade + desliz), barra de progreso de 3 px con el tiempo restante (3.5 s) y botón `×` para cerrarlo con un clic (pausa la barra al iniciar la salida). **Apilamiento**: cola FIFO con temporizador individual por toast — máximo **3 visibles** y globo `+N` con los pendientes (entran a la pila con su duración completa cuando hay sitio).
- Modal de vista (`admin-config-view-modal`): `TEXTAREA` `readOnly` que muestra el JSON con switch local **Mostrar JSON** con textos `onLabel`/`offLabel` configurables desde el JSON (p. ej. `FORMATTED`/`RAW`); se abre con clic en la fila o con "Ver" del menú.
- Iconos: el JSON declara el icono como clase FA; el frontend lo **normaliza** (`frontend/src/components/core/icons.ts`) — `fa-users` o `users` se aceptan y se complementan con `fa-solid`, mientras que `fa-solid fa-*` / `fas fa-*` se usan tal cual (sin prefijo de estilo, FA6 no aplica `font-family` y el glifo sale invisible).
- Feedback de clic en botones: `FeedbackButton` (`frontend/src/components/core/feedback.tsx`) aplica **por defecto** escala al presionar (`active:scale-[0.97]`) + onda (ripple) desde el punto del clic y cursor `pointer`; configurable por componente con `"feedback": "both" | "press" | "ripple" | "pulse" | "none"` (default `both`). Se usa en BUTTON, FORM (Cancelar/Aplicar/Guardar), MODAL (X), CONFIRM_MODAL (Confirmar/Cancelar/X), DROPDOWN (trigger/ítems) y TABLE (`rowActions` en línea); la onda usa `currentColor` y la pulsación (`.sdui-pulse-click`) usa la propiedad `scale` para no pisar `translate`/`transform` del elemento.
- Sidebar colapsable: marca siempre visible; control de colapso en borde derecho del sidebar.
- Dark/light: default según `prefers-color-scheme`, toggle manual persistido en `localStorage`.

## 9. Persistencia UI

- Tabla: `ui_configurations` (entidad `UiConfigurationEntity`), columna `source` (`SEED`/`ADMIN`; las filas antiguas sin valor se leen como `SEED`).
- Puerto: `UiConfigurationPort` (`findPublishedByViewId`, `save`, `findAll`, `findPage`, `findById`, `findLatestByViewId`, `insert`, `update`, `deleteById`).
- Adapter: `UiConfigurationJpaAdapter` (Jackson `ObjectMapper`); `findAll` ordena por `viewId` asc (secundario `configurationVersion` asc); `findPage` usa `PageRequest.of(page, size, <mismo sort>)` + `count()`; `insert` calcula `configurationVersion` = máxima + 1 por `viewId`; `update` edita en lugar. Los puertos de módulos (`User/Product/OrderRepositoryPort`) exponen `findPage` con `PagedResult<T>` (`core/domain/model`).
- Seed: `UiSeedConfig` publica 5 vistas demo (`users-page`, `products-page`, `orders-page`, `admin-configs-page`, `navbar`); si la vista ya existe y el JSON cambió, republica con `configurationVersion + 1`; **si la última versión de la vista tiene `source = ADMIN`, el seed la salta** (no pisa ediciones del admin). `admin-configs-page` incluye `PAGINATION` (`targetId: admin-configs-table`, `pageSize: 10`, `pageSizeOptions: [10,15,20]`) debajo de la tabla.

**Nota operativa:** el seed compara el layout publicado vs. el seed; si difieren, republica automáticamente (no requiere limpiar BD a mano). La BD la administra el usuario (credenciales en `backend/.env`, ver `backend/.envExample`; no versionar `.env`).

## 10. Validación y seguridad

- Backend: validación de propiedades por componente + validación de árbol (ids únicos, tipos registrados, acción/form básicos) + reglas padre-hijo mediante el método `default validateChildren` de `SduiComponent` (p. ej. `NAVBAR` exige hijos `NAV_ITEM`).
- Frontend: Zod valida la `ViewConfiguration` antes de renderizar.
- No se ejecuta código desde JSON; acciones limitadas a catálogo.
- Confirmación en acciones destructivas mediante componente `CONFIRM_MODAL` (sin alertas nativas).
- No hardcodear credenciales en `application.properties`: usar placeholders `${DB_*}` resueltos desde `backend/.env` (cargado por `SuiApplication`; template `backend/.envExample`).

## 11. Verificación ejecutada

- Última verificación (recarga al guardar config + menú desplegable): fix de "los cambios no se ven al guardar" — `Form`/`API` notifican `notifyUiConfigSaved(viewId)` y `App` recarga en silencio la vista actual o el navbar si coincide (antes solo se refrescaba la tabla; la vista y el navbar se cargaban una sola vez). Fix del `DropdownMenu` que se cerraba solo: con scroll de cualquier contenedor (p. ej. `overflow-x-auto` de la tabla por focus) ahora **se reposiciona** en vez de cerrar. Verificación E2E con Chrome headless (playwright-core + Chrome del sistema, vite dev → backend aislado 8081): editar la vista actual → botón actualizado **sin navegar** ✓; editar `navbar` → sidebar actualizado **sin recargar** ✓; editar otra vista → "Ver" muestra el JSON nuevo y al navegar el título nuevo ✓; `DropdownMenu` abre correctamente a 1280×720 ✓; `cd frontend && npm run build`, `npm run lint` (0 errores) y `npm test` → **OK (50 tests vitest)**; sin cambios de lógica en backend (CORS temporal de prueba revertido).
- Última verificación (componente `PAGINATION` + paginación server-side): `cd backend && ./mvnw clean compile` → **OK**; `./mvnw test -Dtest='*ComponentTest,ConfigurationValidationServiceTest'` → **56 tests OK** (incluye `PaginationComponentTest` ×8); `cd frontend && npm run build`, `npm run lint` (0 errores) y `npm test` → **OK** (50 tests vitest, +17 de `pagination.ts`). Smoke runtime aislado (puerto 8081, BD `suipoc_smoke`): `GET /ui/admin/configurations` sin params → **array** de 5 (`viewId` asc) y con `?page=0&size=2` → `{items:2, totalItems:5, totalPages:3, page:0, pageSize:2}` (última página `page=2` → 1 item); 3 usuarios creados → `users?page=0&size=2` → 2 items, `page=1` → 1 item, `page=99` → `items:[]` con `totalItems:3` correcto, sin params → array de 3, `page=-5&size=999` → clamp `page:0, pageSize:100`; `GET /ui/views/admin-configs-page` sirve el nodo `PAGINATION` (`targetId: admin-configs-table`, `pageSize: 2`, `pageSizeOptions: [2,5,10]`); `POST` con `PAGINATION` válido → 200 y DELETE → 200; inválidos (`currentPage: 0`, `pageSizeOptions: ["10"]`, `disabled: "si"` + `pageSize: 0`) → **400 con `errors[]`**; `navbar` → 200. Corrección detectada en el smoke: faltaba el import de `PageResponse` en los 4 controllers (el compile incremental lo había enmascarado) → recompilado con `clean`.
- Verificación anterior (formato de fecha/hora de sistema en `TABLE`): `cd frontend && npm run build`, `npm run lint` (0 errores) y `npm test` → **OK** (33 tests vitest: `rules`, `progress`, `confirmText`, `tableOrder`, `datetime`); sin cambios de backend.
- Verificación previa (orden del admin + `TABLE.sortable`/`TABLE.columnReorder`): `cd backend && ./mvnw -q -DskipTests compile` → **OK**; `./mvnw test -Dtest='*ComponentTest,ConfigurationValidationServiceTest'` → **48 tests OK** (incluye `TableComponentTest`); `cd frontend && npm run build`, `npm run lint` (0 errores) y `npm test` → **OK** (28 tests vitest). Smoke runtime aislado (puerto 8081, BD `suipoc_smoke`): `GET /ui/admin/configurations` → 200 con `viewId` **ascendente** (`admin-configs-page, navbar, orders-page, products-page, users-page`); seed republica la tabla admin con `sortable: true` y `columnReorder: true`; `POST` con `sortable: "si"` → **400** `TABLE.sortable debe ser booleano`; `POST` con ambos flags booleanos → 200 y DELETE → 200.
- Lote anterior (componentes `LISTBOX`/`PROGRESS_BAR`/`LAYOUT` + extensiones `CONFIRM_MODAL`/`INPUT`): `cd backend && ./mvnw -q -DskipTests compile` → **OK**; `./mvnw test -Dtest='…ComponentTest,ConfigurationValidationServiceTest'` → **31 tests OK** (5 suites de componentes + regresión del acumulador de errores); `cd frontend && npm run build`, `npm run lint` y `npm test` → **OK** (18 tests vitest: `rules`, `progress`, `confirmText`). Smoke runtime aislado (puerto 8081, BD `suipoc_smoke`): POST con los 5 componentes → 200; `GET /ui/views/…` sirve `PAGE,LAYOUT,LISTBOX,PROGRESS_BAR,INPUT,CONFIRM_MODAL`; 5 configuraciones inválidas (enum LAYOUT, regex inválido, `REQUIRE_TEXT` sin `requiredText`, LISTBOX sin opciones, `confirmationMode` desconocido) → **400 con `errors[]`**; DELETE → 200.
- Corrección de bug detectada en el smoke: `ConfigurationValidationService` entregaba a `validateProps` una lista inmutable (`List.copyOf`), por lo que `errors.add` de cualquier componente lanzaba `UnsupportedOperationException` → 500; ahora acumula en una lista mutable local y fusiona en `ValidationResult` (cubierto por `ConfigurationValidationServiceTest`).
- Backend: `cd backend && ./mvnw -q -DskipTests compile` — **OK**.
- Frontend: `cd frontend && npm run build` — **OK**.
- Smoke test runtime (arranque real + MySQL del usuario):
  - `GET /api/v1/ui/admin/configurations` → 200 con las 4 vistas seed (`source=SEED`).
  - `GET /api/v1/ui/views/admin-configs-page` → 200.
  - `POST` con JSON malformado → 400; `POST` con tipo de componente no registrado → 400 con `errors[]`.
  - `POST` válida → fila `source=ADMIN` creada; `POST /{id}/clone` → nueva vista `ADMIN` versión 1; `PUT /{id}` → edición en lugar y `GET /ui/views/{viewId}` sirve la versión editada; `DELETE` → 200 y segundo `DELETE` → 404.
  - Nuevo layout del seed (rowClick, menú Ver, separador, modal vista, switch de formato) → `POST` de validación 200 + `viewConfigurationSchema` Zod **OK** (fila temporal creada y eliminada).
  - Filas de prueba eliminadas; BD de vuelta a las 4 vistas seed.

## 12. Pendientes / evolución recomendada

1. Maven multi-módulo real (separar `core`/`components`/`modules`/`common` en módulos Maven independientes).
2. NetworkNT JSON Schema + versionado formal de contrato.
3. CRUD genérico controlado `/api/v1/data/{model}` con allowlist/metadata.
4. Flyway/migraciones versionadas (cuando se defina estrategia de BD).
5. AuthN/AuthZ backend (Spring Security) y permisos por acción/modelo.
6. Tests automatizados (validación config, DAOs/services, flujo UI) y CI.
