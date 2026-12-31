# SDUI Platform Framework
## Documento maestro de arquitectura y guía de implementación

**Tipo de documento:** Arquitectura de software + especificación técnica + guía de implementación
**Proyecto:** SDUI Platform Framework (framework genérico Server-Driven UI)
**Estado:** PoC en desarrollo
**Backend:** Java 17 + Spring Boot 4
**Frontend:** React + TypeScript
**Arquitectura:** Monolito modular MVC por funcionalidades (common + core agnóstico + catálogo de componentes + módulos de negocio)
**Versión del documento:** 2.0

---

# 1. Objetivo del proyecto

Construir un **framework SDUI genérico, extensible y reutilizable** (no una aplicación de usuarios). El framework proporciona un motor común; los desarrolladores incorporan módulos de negocio (users, products, orders, suppliers, inventory, etc.) declarando modelos, validaciones y configuraciones UI, **sin modificar el core** y **sin acoplarse a una base de datos específica**.

El backend define declarativamente la estructura y configuración de las interfaces; el frontend interpreta esas configuraciones y renderiza componentes registrados. La interfaz no queda acoplada a implementaciones específicas del frontend.

El backend debe poder definir:

- Estructura de pantallas y composición de componentes.
- Componentes visuales y sus propiedades tipadas.
- Fuentes de datos y acciones disponibles (catálogo controlado).
- Navegación y comportamientos configurables.
- Modelos de negocio, metadatos y validaciones por módulo.

El frontend debe interpretar estas configuraciones mediante un motor de renderizado dinámico.

## 1.1. Objetivos principales

1. Construir un motor SDUI genérico y agnóstico al dominio.
2. Mantener desacoplados backend y frontend.
3. Mantener el core independiente de modelos de negocio y de tecnologías de persistencia.
4. Permitir agregar componentes y módulos sin modificar el core.
5. Permitir definir pantallas mediante configuraciones JSON almacenadas y versionadas.
6. Separar componentes visuales, acciones de negocio y datos de negocio.
7. Validar configuraciones antes de publicarlas/servirlas.
8. Mantener arquitectura escalable, mantenible y sin sobreingeniería.
9. Dejar preparada la arquitectura para autenticación y autorización.
10. Permitir futura administración de configuraciones desde una interfaz propia.

## 1.2. Alcance inicial del PoC

El PoC debe demostrar **genericidad** (no una arquitectura de usuarios disfrazada de framework). Incluye:

- Core con contratos y motores base.
- Catálogo de componentes SDUI en backend (contratos/propiedades/validadores) y frontend (registry).
- Configuraciones UI en JSON **persistidas en BD** (MySQL en PoC) detrás de un puerto.
- 3 módulos de negocio de ejemplo: `users`, `products`, `orders` (modelos/validadores/repositorios/configs UI distintos).
- CRUD base controlado por metadatos/permisos/operaciones permitidas (no CRUD universal inseguro).
- Flujo end-to-end: JSON en BD -> validación -> API UI -> Zod -> DynamicRenderer -> acciones controladas -> API negocio -> persistencia.

Los módulos de ejemplo son casos de demostración; el objetivo es el framework.

---

# 2. Stack tecnológico

## 2.1. Backend

| Tecnología | Responsabilidad |
|---|---|
| Java 17 | Lenguaje principal |
| Spring Boot 4.0.11 (verificado en `backend/pom.xml`) | Framework principal / ensamblaje |
| Maven | Build (módulo único; objetivo multi-módulo) |
| Spring Web | API REST |
| Spring Data JPA | Adaptador de persistencia (no dependencia del core) |
| Hibernate | ORM del adaptador JPA (`ddl-auto` crea el esquema) |
| MySQL 8 | Base de datos PoC (contenedor Docker) |
| Jackson | Serialización/deserialización JSON (`ObjectMapper` en controller/adaptador) |
| Lombok | Reducción de boilerplate |
| SLF4J + Logback | Logging |
| Spring Validation / Jakarta Validation | Validación estructural de entrada |
| JUnit 5 + Mockito | Pruebas (dependencias de test; suite pendiente de escribir) |

**No usado en el PoC (evolución):** H2, Flyway, NetworkNT JSON Schema, MapStruct, Springdoc OpenAPI — ver `docs/DOCUMENTO_TECNICO.md` §3.1.

### Decisiones

- Usar Java Records para DTOs/modelos inmutables cuando corresponda.
- Usar Lombok donde aporte valor.
- Core sin dependencias de JPA/Hibernate/JDBC/Mongo/Spring Data.
- Modelos de negocio sin anotaciones JPA ni metadatos de framework; la configuración vive en el JSON de la vista.
- Entidades JPA separadas del dominio/modelo de negocio.
- Sin DAO adicionales si Spring Data JPA cubre la necesidad.
- Sin microservicios en la primera etapa.
- Arquitectura MVC por funcionalidades: puertos como interfaces en `core/ports` (conservados), implementaciones JPA en los DAOs de cada feature.

## 2.2. Frontend

| Tecnología | Responsabilidad |
|---|---|
| React | UI |
| TypeScript | Tipado estático |
| Vite | Build/dev server |
| Tailwind CSS | Estilos semánticos mapeados en FE |
| Font Awesome | Iconografía por identificador semántico |
| React Router | Navegación |
| TanStack Query | Datos/caché/invalidación |
| Axios | Cliente HTTP centralizado |
| Zod | Validación runtime de respuestas/configs |

### Configuración TypeScript

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

No usar `any` indiscriminadamente. Tipado fuerte en configuraciones SDUI, props de componentes, acciones, respuestas API, datasources y handlers.

---

# 3. Arquitectura general

## 3.1. Estructura de alto nivel

```text
sdui-platform/
├── backend/
│   ├── pom.xml                      (módulo Maven único)
│   ├── src/main/java/com/lbriones/sui/
│   │   ├── common/                  (config, excepciones ProblemDetail, PageResponse)
│   │   ├── core/
│   │   │   ├── configuration/       (feature configuración UI: controller/service/validator/dao/repository/entity/dto/seed)
│   │   │   ├── component/           (ComponentRegistry)
│   │   │   ├── ports/               (SduiComponent, UiConfigurationPort)
│   │   │   └── domain/              (contratos ViewConfiguration/UiNode/Validation*/PagedResult)
│   │   ├── components/              (catálogo de componentes SDUI del backend)
│   │   ├── modules/
│   │   │   ├── users/               (controller/service/dao/repository/entity/model/dto/mapper/validator)
│   │   │   ├── products/            (idem)
│   │   │   └── orders/              (idem)
│   │   └── SuiApplication.java      (ensamble Spring Boot)
├── frontend/
└── AGENTS.md
```

Cada feature sigue el flujo **Controller → Service → DAO → Repository → Entity**, con `model`/`dto`/`mapper` separados del modelo JPA. El core del framework no conoce `User`/`Product`/`Order`.

## 3.2. Responsabilidades

| Parte | Responsabilidad |
|---|---|
| `sdui-core` | Motor SDUI, contratos, metadatos, validación, registros, engines, puertos. Sin negocio concreto. |
| `sdui-components` | Definiciones/propiedades/validadores de componentes SDUI (Button, Input, Select, etc.). |
| `modules/*` | Modelos de negocio, validadores, repositorios de dominio, configs UI y casos de uso por módulo. |
| `sdui-adapters/*` | Implementaciones técnicas (Jackson, JPA, web). |
| `sdui-application` | Arranque, wiring, configuración, escaneo/registro de módulos y componentes. |
| `frontend` | Consume config UI, valida con Zod, renderiza por registry, ejecuta acciones controladas. |

> **Nota de arquitectura (estado real):** el PoC implementa MVC por funcionalidades sobre un módulo Maven único (`common/`, `core/`, `components/`, `modules/*`), no los módulos Maven multi-módulo de la tabla. La responsabilidad conceptual se conserva: `core` = contratos/validación de configuración UI, `components` = catálogo SDUI, `modules` = negocio, `common` = transversal. La tabla anterior describe la evolución objetivo multi-módulo.

## 3.3. Regla fundamental

**El core no debe conocer `User`, `Product`, `Order` ni entidades específicas de ningún módulo.** El core conoce contratos e interfaces; los módulos implementan contratos; los adaptadores conectan interfaces con tecnologías concretas.

## 3.4. Flujo general

```text
  Frontend                         Backend
     |                               |
     |  GET /api/v1/ui/views/{id}    |
     |------------------------------>|
     |                               |--> UiConfigurationPort (BD JSON)
     |                               |--> Jackson/JsonNode
     |                               |--> JSON Schema (NetworkNT)
     |                               |--> Validación semántica (component/action/datasource)
     |<------------------------------|    ViewConfiguration JSON
     |-- Zod --> DynamicRenderer --> ComponentRegistry --> UI
     |-- ActionExecutor --> ActionRegistry --> API negocio (/api/v1/...)
     |                               |--> caso de uso módulo
     |                               |--> validación dominio
     |                               |--> ModelRepository (puerto) -> adaptador JPA
```

---

# 4. Core del framework (backend)

## 4.1. Capas/paquetes del core

```text
sdui-core/src/main/java/.../core/
├── domain/
│   ├── component/        (ComponentType/Definition/Metadata contracts)
│   ├── configuration/    (ViewConfiguration, ComponentNode, DataSourceDef, ActionDef)
│   ├── metadata/         (ModelMetadata, FieldMetadata)
│   ├── model/            (contratos base)
│   ├── validation/       (ValidationResult, errores)
│   ├── action/
│   └── datasource/
├── application/
│   ├── engine/           (ComponentEngine, ConfigurationEngine, ModelEngine, ActionEngine)
│   ├── registry/         (ComponentRegistry, ModelRegistry, ActionRegistry, ModuleRegistry)
│   ├── service/
│   └── usecase/
└── ports/
    ├── persistence/      (ModelRepository, UiConfigurationRepository)
    ├── serialization/    (JsonSerializer)
    ├── configuration/    (UiConfigurationPort)
    └── module/           (SduiModule)
```

## 4.2. Contratos de modelo de negocio (metadata propia)

Los modelos de negocio son clases Java normales con metadatos del framework (no JPA):

```java
@SduiModel(name = "orders")
public class Order {
    @SduiId
    @SduiGeneratedValue
    private Long id;

    @SduiField(required = true)
    private String orderNumber;

    @SduiField(required = true)
    private LocalDate orderDate;

    @SduiField(required = true)
    private OrderStatus status;
}
```

Contratos base:

```java
public interface ModelValidator<T> {
    ValidationResult validate(T model);
}

public interface ModelRepository<T, ID> {
    Optional<T> findById(ID id);
    List<T> findAll();
    T save(T model);
    void deleteById(ID id);
}
```

Reglas:
- `@SduiField(unique=true)` es metadato declarativo; la unicidad real la aplica persistencia + validación de negocio.
- Separar validación estructural (forma/tipos/requeridos) de validación de negocio (reglas de dominio, unicidad, estado).
- El core interpreta metadatos una vez (scanner) y los expone como `ModelMetadata`.

## 4.3. Registro de módulos

```java
public interface SduiModule {
    String getName();
    void register(ModuleRegistry registry);
}
```

- Los módulos se descubren/registran al arranque (Spring DI / registro explícito en application).
- El registro de repositorios/beans se resuelve por inyección de dependencias, no por instanciación manual en el core.
- Agregar un módulo no debe requerir cambios en core.

## 4.4. Motores del core

| Motor | Responsabilidad |
|---|---|
| Component Engine | Registro de componentes, propiedades tipadas, validación de definiciones. |
| Configuration Engine | Carga/valida/versiona/publica/entrega configuraciones UI JSON. |
| Model Engine | Metadata de modelos, resolución de operaciones CRUD controladas. |
| Action Engine | Catálogo de acciones permitidas y reglas de ejecución/autorización. |

---

# 5. Componentes SDUI (backend)

## 5.1. Concepto

Los componentes SDUI son capacidades del framework. Cada componente define contrato, propiedades, validador y tipo. El backend valida y almacena configuraciones; el frontend renderiza.

No todos los componentes requieren lógica de negocio en backend, pero sí contrato y validación de configuración.

## 5.2. Contrato

```java
public interface SduiComponent<P> {
    String getType();
    Class<P> getPropertiesClass();
    ComponentValidator<P> getValidator();
}

public interface ComponentValidator<P> {
    ValidationResult validate(P properties);
}
```

Ejemplo conceptual:

```java
public record InputProperties(
    String name, String label, String placeholder,
    String inputType, Boolean required, String defaultValue
) {}
```

## 5.3. Catálogo inicial

| Componente | Rol |
|---|---|
| PAGE | Contenedor raíz |
| LAYOUT / GRID | Distribución |
| CARD | Contenedor visual |
| TEXT | Texto |
| BUTTON | Acción |
| INPUT | Entrada texto/email/number |
| TEXTAREA | Entrada multilinea |
| SELECT | Selección |
| CHECKBOX | Booleano |
| TABLE | Listado tabular |
| FORM | Contenedor de campos + submit action |
| MODAL | Contenedor overlay |
| NAVBAR | Shell de navegación (sidebar + header) construido desde JSON |
| NAV_ITEM | Sección del navbar (label, ícono, vista destino) |
| PAGINATION | Paginación (primera/anterior/ventana/siguiente/última) compartida con TABLE vía `targetId` |

Implementar primero: PAGE, TEXT, BUTTON, INPUT, SELECT, CHECKBOX, TABLE, FORM, CARD, LAYOUT, MODAL. Extensiones futuras (DATE_PICKER, AUTOCOMPLETE, CHART, etc.) se agregan como nuevos componentes sin reescribir el motor.

## 5.4. Component Registry (backend)

- Registro central `type -> SduiComponent`.
- Sin `switch` gigante.
- Al validar una config: identificar tipo, verificar registro, deserializar propiedades a su record/clase, validar propiedades, validar hijos recursivamente, validar action/dataSource.

---

# 6. Configuración UI JSON (persistida en BD)

## 6.1. Requisito clave

Las pantallas se describen con JSON declarativo **persistido en base de datos**. El FE se construye interpretando ese JSON. Agregar un componente nuevo no debe cambiar el formato general de las vistas.

## 6.2. Modelo de persistencia (puerto)

Tabla lógica `ui_configurations`:

| Campo | Descripción |
|---|---|
| id | Identificador interno |
| view_id | Identificador lógico de vista (único por versión publicada/contexto) |
| module | Módulo dueño (users/products/orders/...) |
| schema_version | Versión del contrato SDUI |
| configuration_version | Versión de la configuración |
| configuration | JSON de definición UI (JSON nativo o texto JSON según adaptador) |
| status | DRAFT / PUBLISHED / ARCHIVED |
| created_at / updated_at | Auditoría |

La persistencia se accede mediante puerto (`UiConfigurationRepository`/`UiConfigurationPort`); el core no depende de H2/JPA/columna JSON concreta.

## 6.3. Contrato de vista

```json
{
  "viewId": "users-create",
  "title": "Crear usuario",
  "schemaVersion": "1.0",
  "configurationVersion": 1,
  "layout": { "id": "root", "type": "FORM", "properties": {}, "children": [] }
}
```

Diferenciar: `apiVersion` (REST) vs `schemaVersion` (contrato SDUI) vs `configurationVersion` (publicación de vista).

## 6.4. Contrato de componente (nodo)

```json
{
  "id": "email",
  "type": "INPUT",
  "properties": { "name": "email", "label": "Correo", "inputType": "EMAIL", "required": true },
  "children": [],
  "dataSource": { },
  "action": { }
}
```

Reglas: `id` único dentro de la vista; `type` registrado; omitir opcionales vacíos; árbol recursivo; sin HTML/JS/código ejecutable.

## 6.5. Ejemplo (form declarativo)

```json
{
  "viewId": "users-create",
  "schemaVersion": "1.0",
  "configurationVersion": 1,
  "layout": {
    "id": "user-form",
    "type": "FORM",
    "properties": { "title": "Crear usuario", "submitLabel": "Guardar" },
    "children": [
      { "id": "name", "type": "INPUT", "properties": { "name": "name", "label": "Nombre", "inputType": "TEXT", "required": true } },
      { "id": "email", "type": "INPUT", "properties": { "name": "email", "label": "Correo", "inputType": "EMAIL", "required": true } },
      { "id": "role", "type": "SELECT", "properties": { "name": "role", "label": "Rol", "required": true, "options": [{"label":"Admin","value":"ADMIN"},{"label":"User","value":"USER"}] } },
      { "id": "active", "type": "CHECKBOX", "properties": { "name": "active", "label": "Usuario activo", "defaultValue": true } }
    ],
    "action": { "type": "API", "operationId": "users.create" }
  }
}
```

## 6.6. Pipeline de validación

```text
JSON (BD/entrada)
 -> Jackson (parse) -> JsonNode
 -> JSON Schema (NetworkNT, estructura)
 -> Validación semántica (core + component validators)
 -> Modelo tipado / publicación
```

Validación semántica mínima:
- `type` existe en ComponentRegistry.
- `action.type`/`operationId` permitido en ActionRegistry.
- `dataSource`/endpoint permitido (allowlist o id lógico).
- Propiedades válidas para el componente.
- IDs únicos en la vista.
- Límites de profundidad/cantidad de nodos.
- `schemaVersion` soportada.
- Reglas de relación padre-hijo cuando aplique.

## 6.7. Seguridad de parsing

- Jackson detrás de `JsonSerializer` (puerto). Usar `ObjectMapper`/`JsonNode` para configs.
- No habilitar default typing/polymorphic deserialization global para JSON externo.
- Si hay polimorfismo, subtipos explícitos permitidos.
- No aceptar clases/métodos/expresiones ejecutables desde JSON.

---

# 7. API REST

Base: `/api/v1`. Separar UI config, datos genéricos controlados y casos de uso específicos.

## 7.1. Configuración UI

```http
GET /api/v1/ui/views/{viewId}
```
Devuelve configuración publicada y validada.

## 7.2. Datos de negocio (genérico controlado)

```http
GET    /api/v1/data/{model}
GET    /api/v1/data/{model}/{id}
POST   /api/v1/data/{model}
PUT    /api/v1/data/{model}/{id}
DELETE /api/v1/data/{model}/{id}
```

Solo para modelos registrados y operaciones explícitamente habilitadas por metadata/permisos. No exponer modelos internos arbitrariamente. Casos de uso complejos (aprobar orden, cerrar factura, etc.) usan endpoints específicos de módulo.

## 7.3. Endpoints específicos de módulo (cuando aplique)

Permitidos para procesos no-CRUD o con semántica de negocio propia, p. ej. `/api/v1/orders/{id}/approve`.

## 7.4. Errores

- `@RestControllerAdvice` + `ProblemDetail`.
- 400 inválido, 401 no autenticado, 403 sin permiso, 404 no encontrado, 409 conflicto, 500 inesperado.
- Sin stack traces ni detalles internos al cliente.

---

# 8. Módulos de negocio (ejemplo de genericidad)

## 8.1. Estructura de un módulo

```text
modules/orders-module/
├── model/           (Order.java, OrderItem.java)  // sin JPA
├── validation/      (OrderValidator.java)
├── repository/      (OrderRepository.java extends ModelRepository)
├── service/         (casos de uso)
├── configuration/   (seed JSON / definición de vistas del módulo)
└── OrdersModule.java
```

## 8.2. Reglas

- Modelo independiente de persistencia.
- Validadores independientes.
- Repositorio de dominio = interfaz (puerto).
- El DAO de cada feature implementa el puerto (`UiConfigurationDao implements UiConfigurationPort`); la persistencia JPA vive en `modules/*/{dao,repository}` y `core/configuration/{dao,repository}`.
- Config UI del módulo referencia componentes registrados y acciones/operationIds permitidos.
- Módulo registrable sin tocar core.

## 8.3. PoC mínimo

Implementar 3 módulos para probar genericidad:
- `users`: campos simples, unicidad email.
- `products`: campos numéricos/estado/categoría.
- `orders`: relación/estado/fechas (caso más complejo, puede incluir endpoint específico si hace falta).

Cada uno con: modelo+metadata, validador, repositorio, config UI en BD (list/create mínimo), pruebas básicas.

---

# 9. Frontend: arquitectura

## 9.1. Estructura

```text
frontend/src/
├── api/                  (http.ts, views.ts, data.ts)
├── components/
│   ├── core/             (Button/Input/Select/Checkbox/Table/Form/Card/Layout/Modal/Text)
│   ├── registry/         (componentRegistry.ts)
│   └── DynamicRenderer/   (DynamicRenderer.tsx)
├── actions/              (actionRegistry.ts, actionExecutor.ts, handlers/)
├── schemas/              (view.schema.ts - Zod)
├── types/                (sdui.ts, actions.ts, api.ts)
├── hooks/
├── pages/
├── routes/
└── main.tsx
```

## 9.2. DynamicRenderer + Registry

- Resolver por `componentRegistry[type]`; sin `switch` gigante.
- Componente desconocido -> fallback seguro (`UnsupportedComponent`).
- Render recursivo para contenedores (`children`).
- Tipado con mapa de props por componente (discriminated union / mapped types), no props `any`.

## 9.3. Estilos e iconos

- Backend envía valores semánticos (`variant`, `size`, `tone`, `icon`).
- Frontend mapea a clases Tailwind/íconos Font Awesome mediante registries/maps.
- Prohibido aceptar clases Tailwind arbitrarias o URLs/íconos arbitrarios desde config.

## 9.4. Acciones

- `ActionRegistry` + `ActionExecutor`; componentes solo disparan acciones declarativas.
- Tipos iniciales: `NAVIGATE`, `API`, `OPEN_MODAL`, `CLOSE_MODAL`, `REFRESH_DATA`.
- Sin ejecución de funciones arbitrarias por nombre desde backend.
- Datasources/endpoints por allowlist o id lógico; cliente HTTP centralizado; datos con TanStack Query.

---

# 10. Validación, seguridad y logging

## 10.1. Validación

- Backend: JSON Schema + validación semántica + validación de modelo/negocio.
- Frontend: Zod antes de renderizar.
- Mantener consistencia entre JSON Schema, tipos TS y Zod.

## 10.2. Seguridad

- Sin JWT en PoC inicial, pero arquitectura lista para Spring Security + OAuth2 Resource Server.
- Autorización siempre en backend.
- Ocultar botones no es autorización.
- Endpoints/acciones/datasources/modelos expuestos controlados por allowlist/registro.
- No ejecutar código/expresiones de configs.

## 10.3. Logging

- SLF4J + Logback (`@Slf4j`).
- No loggear secretos/tokens/datos sensibles.
- Niveles: ERROR/WARN/INFO/DEBUG/TRACE según corresponda.
- Incluir contexto útil (viewId, model, operationId) sin ruido.

---

# 11. Persistencia y adaptadores

## 11.1. Puertos (core)

- `UiConfigurationRepository` (guardar/obtener/publicar configs UI).
- `ModelRepository<T,ID>` (CRUD base por modelo).
- `JsonSerializer` (serialización).

## 11.2. Adaptadores PoC

- **JPA/MySQL**: implementa repositorios y almacenamiento de `ui_configurations` (JSON como texto en la columna `configuration`; esquema creado por `ddl-auto`).
- **Jackson**: parsea la configuración en el borde web con `ObjectMapper` (controller/admin) y serializa respuestas.
- **Spring Web**: controllers/advice/config.

## 11.3. Regla de dependencia

Dependencias apuntan hacia el core/puertos. El core no importa clases de adaptadores ni de módulos concretos.

---

# 12. Estrategia de pruebas

## 12.1. Backend

- Unit: validadores de modelo, validadores de componentes, metadata scanner/registry, action/component registries.
- Unit/integration: ConfigurationEngine (schema + semántica), JsonSchema validation, UiConfigurationRepository adapter.
- Integration: API UI sirve config válida; CRUD controlado por modelo; rechazo de config inválida (tipo desconocido, action no permitida, ids duplicados, profundidad excesiva).
- Módulos: pruebas por módulo (users/products/orders).

## 12.2. Frontend

- Zod schema acepta/rechaza configs.
- DynamicRenderer renderiza árbol recursivo.
- Registry resuelve componentes/acciones conocidos y fallback seguro para desconocidos.
- Estados loading/error/empty.
- Acciones disparan handlers controlados y refrescan datos.

## 12.3. Criterio

No declarar "funciona" sin ejecución real de build/tests.

---

# 13. Implementación por fases

## Fase 1 — Base y contratos
- Maven multi-módulo backend + frontend Vite.
- Core contracts: `SduiComponent`, `ComponentRegistry`, `ModelMetadata/Registry`, `ModelValidator`, `ModelRepository`, `SduiModule`, `JsonSerializer`, `ValidationResult`.
- Flyway + H2 + OpenAPI + ProblemDetail + logging.
- Criterio: compila backend y frontend.

## Fase 2 — Component/Configuration Engine
- Componentes backend iniciales (contratos/props/validators).
- JSON Schema + NetworkNT + validación semántica.
- `ui_configurations` en BD + seed de vistas demo.
- Endpoint `GET /api/v1/ui/views/{viewId}`.
- Criterio: config inválida rechazada; válida servida.

## Fase 3 — Model Engine + persistencia agnóstica
- Metadata scanner/registry.
- CRUD genérico controlado (`/api/v1/data/{model}`) para modelos registrados.
- Adaptador JPA + mappers + entidades separadas.
- Criterio: operaciones CRUD funcionan para modelos demo habilitados.

## Fase 4 — Frontend SDUI
- Tipos TS + Zod + API client.
- DynamicRenderer + component registry + componentes core.
- Action registry/executor + TanStack Query.
- Criterio: vista renderizada desde JSON de BD.

## Fase 5 — Módulos demo (genericidad)
- `users`, `products`, `orders` con modelos/validators/repos/configs.
- Vistas list/create mínimas por módulo.
- Criterio: mismo core soporta los 3 módulos sin cambios específicos de dominio en core.

## Fase 6 — Integración E2E y hardening
- Pruebas integración, manejo de errores, límites de árbol/ids, allowlists.
- Documentar ejecución real.

## Fase 7 — Futuro (fuera de PoC)
- Admin UI de configs, draft/publish/auditoría avanzada.
- AuthN/AuthZ (Spring Security/OAuth2 Resource Server).
- Datasource ids lógicos, i18n, cache/ETag, más componentes.

---

# 14. Reglas arquitectónicas obligatorias

## Backend
1. Java 17, Spring Boot 4.0.11, Maven (objetivo: multi-módulo; estado actual: módulo único).
2. Arquitectura MVC por funcionalidades (Controller → Service → DAO → Repository → Entity) por feature.
3. Core sin modelos de negocio ni dependencias de persistencia/frameworks concretos.
4. Modelos de negocio sin JPA; entidades JPA separadas.
5. Modelos de negocio como POJOs/Lombok sin metadatos de framework (la configuración vive en el JSON de la vista, no en anotaciones de modelo).
6. Validadores de dominio/componentes independientes.
7. Puertos como interfaces en `core/ports` + DAOs/repositories por feature (JPA); Jackson en el borde web.
8. Jackson (`ObjectMapper`) para parsear configs en el borde web; sin polymorphic typing inseguro.
9. Validación de configs: propiedades por componente + árbol (ids únicos, tipos registrados); NetworkNT JSON Schema queda como evolución (no usado en el PoC).
10. ProblemDetail para errores; SLF4J+Logback.

## Frontend
1. React + TS estricto + Vite.
2. Tailwind + Font Awesome (clases FA declaradas en el JSON y normalizadas en FE; sin iconos/URLs arbitrarios).
3. TanStack Query + Axios centralizado.
4. Zod para validar configs/respuestas.
5. Component Registry + ActionExecutor (catálogo de acciones controlado) + DynamicRenderer recursivo.
6. Sin switch gigante; sin ejecución dinámica de código.

## SDUI
1. Separar config UI / datos negocio / acciones.
2. JSON declarativo, sin HTML/JS ejecutable.
3. Catálogo controlado de componentes, acciones, modelos expuestos y datasources.
4. Configs UI persistidas en BD con versionado y estado.
5. Validar en backend y frontend.
6. Limitar profundidad/tamaño/ids duplicados.
7. No CRUD universal inseguro; operaciones controladas por metadata/permisos.

---

# 15. Aspectos que deben evitarse

- Acoplar core a User/Product/Order o a JPA.
- CRUD genérico sin controles.
- Switch gigante en renderer/engines.
- Ejecución de funciones/código desde JSON.
- Clases Tailwind/URLs arbitrarias desde backend.
- Duplicar validaciones innecesariamente.
- Sobreingeniería/microservicios prematuros.
- Afirmar funcionamiento sin build/tests ejecutados.

---

# 16. Criterios de calidad y DoD del PoC

- [x] Backend compila y arranca (Java 17) — verificado con MySQL Docker, seed ejecutado, puerto 8080.
- [x] Frontend compila y arranca — `npm run build` OK, Vite dev en 5173 con proxy `/api` → 8080.
- [x] MySQL (Hibernate `ddl-auto`) crea las tablas (negocio + `ui_configurations`) — inserts del seed visibles en log.
- [x] Config UI se guarda/lee desde BD — `GET /api/v1/ui/views/{viewId}` (5 vistas) y admin configs responden 200.
- [x] Validación por componente + árbol (ids únicos, tipos registrados) rechaza configs inválidas — `POST /validate` con tipo no registrado → `valid:false`.
- [x] `GET /api/v1/ui/views/{viewId}` entrega config válida; inexistente → 404.
- [ ] Zod valida config en frontend — build+tests OK, pendiente verificación E2E en navegador.
- [ ] DynamicRenderer + registries renderizan árbol recursivo — pendiente verificación E2E en navegador.
- [ ] ActionExecutor ejecuta acciones del catálogo controlado — pendiente verificación E2E en navegador.
- [x] 3 módulos demo (`users/products/orders`) funcionan con el mismo core — mismo patrón feature, sin casos de dominio en core.
- [x] CRUD controlado funciona para modelos habilitados — POST/GET/PUT/DELETE verificados vía API para los 3 módulos (incluye relaciones de `orders`).
- [x] Errores manejados con ProblemDetail — 404/405/500/400 responden `ProblemDetail`.
- [x] Builds de referencia pasan (`mvnw compile`, `mvnw test` 56/57 — el fallo es `contextLoads` preexistente por `${DB_HOST}` sin resolver en el shell de test, `npm run build`, `npm run lint` (solo warnings), `npm test` 50/50).
- [x] Documentación de ejecución actualizada con resultados reales (AGENTS.md §17, DOCUMENTO_TECNICO, README).

---

# 17. Estado actual del repositorio (verificado)

## 17.1. Backend (`backend/`)
- Spring Boot **4.0.11**, Java 17, Maven módulo único `com.lbriones:sui` (`maven.compiler.release=17`).
- Dependencias: `spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`, `mysql-connector-j` (runtime), `lombok` (optional), `spring-boot-devtools` (runtime), `spring-boot-starter-data-jpa-test` / `webmvc-test` (test).
- Arquitectura **MVC por funcionalidades (features)** por paquetes en `com.lbriones.sui` (migrada desde hexagonal; no existe `adapters/` ni `core/application/`):
  - `common/`: transversal — `config/CorsConfig`, `exception/{GlobalExceptionHandler, BusinessException, ResourceNotFoundException}` (ProblemDetail), `response/PageResponse`.
  - `core/configuration/`: feature de configuración UI — `controller/{UiViewController, UiConfigurationAdminController}`, `service/{UiConfigurationService, UiConfigurationAdminService}`, `validator/ConfigurationValidationService`, `dao/UiConfigurationDao` (implementa `UiConfigurationPort`), `repository/UiConfigurationJpaRepository`, `entity/UiConfigurationEntity` (columna `source`), `dto/*` (Save/Clone/Import/Response), `seed/UiSeedConfig`.
  - `core/component/`: `ComponentRegistry` (descubre vía Spring DI los `SduiComponent` del classpath); `core/ports/{SduiComponent, UiConfigurationPort}` (interfaces conservadas por decisión); `core/domain/` (contratos `ViewConfiguration`, `UiNode`, `ActionDefinition`, `DataSourceDefinition`, `UiConfigurationRecord`, `PagedResult`, `validation/*`).
  - `components/`: `PAGE, LAYOUT, FORM, INPUT, TEXTAREA, SELECT, LISTBOX, CHECKBOX, TABLE, BUTTON, TEXT, MODAL, CONFIRM_MODAL, DROPDOWN, PROGRESS_BAR, NAVBAR, NAV_ITEM, PAGINATION` (registrados vía Spring DI en `ComponentRegistry`; `NAVBAR` valida hijos con el método `default validateChildren` de `SduiComponent`, invocado por `ConfigurationValidationService`).
  - `modules/{users,products,orders}/` con la misma estructura por feature: `controller` (solo HTTP), `service` (`@Transactional` + lógica de negocio), `dao` (acceso a persistencia), `repository` (Spring Data JPA), `entity` (JPA separada del modelo), `model` (POJOs sin JPA), `dto`, `mapper` (MapStruct), `validator` (users). `OrderDAO` depende explícitamente de `UserJpaRepository`/`ProductJpaRepository` para resolver relaciones (`user`, `products`) y de `UserDAO`/`ProductDAO` para chequeos de existencia.
  - `seed/UiSeedConfig` (único seed obligatorio del framework): seed de 5 vistas SDUI (`users-page`, `products-page`, `orders-page`, `admin-configs-page`, `navbar`); republica con `configurationVersion + 1` si el JSON cambia y **salta si la última versión tiene `source=ADMIN`**. Contenido actual: opciones de rol `ADMIN`/`USER`/`SUPER_ADMIN` (viven en el JSON, no en el enum); tabla de usuarios con `filterable`, `dropdownMenu` y separador en `rowActions`; tabla admin con `sortable` y `columnReorder` activados y `PAGINATION` (`targetId: admin-configs-table`, `pageSize: 10`, `pageSizeOptions: [10,15,20]`) debajo de la tabla; form admin con `applyLabel:"Aplicar"`; switch `formatJson` y textarea de vista con `onLabel`/`offLabel`/`icon`; vista `navbar` (NAVBAR con marca, secciones, footer y toggles + 4 NAV_ITEM) que define el shell de la app.
- BD MySQL configurada vía placeholders `${DB_HOST}/${DB_PORT}/${DB_DATABASE}/${DB_USERNAME}/${DB_PASSWORD}` en `application.properties`, resueltos desde `backend/.env` (template `backend/.envExample`; `.env` no se versiona y se carga en `SuiApplication.main()`); esquema vía `ddl-auto`; `ui_configurations` + tablas negocio.
- API: `GET /api/v1/ui/views/{viewId}`; admin de configs en `/api/v1/ui/admin/configurations` (GET/POST, PUT/{id}, DELETE/{id}, POST/{id}/clone, POST/validate e POST/import para importar configs JSON con validación previa) con parse Jackson + validación en el borde web; `/api/v1/users|products|orders` con GET/POST/PUT/{id}/DELETE/{id}. Los 4 GET de listado aceptan `?page=&size=` (0-based, clamp page≥0/size 1–100) y devuelven `{items, totalItems, totalPages, page, pageSize}` (`PageResponse`); sin parámetros devuelven el array completo (compat).
- Relaciones: Usuario 1..* Órdenes; Orden *..* Productos (`order_products`); Producto sin usuario.

## 17.2. Frontend (`frontend/`)
- Vite 8 + React 19 + TypeScript strict, Tailwind v4 (`@tailwindcss/vite`), Font Awesome (CDN), Axios, Zod 4, oxlint, vitest (`npm test`, tests unitarios de lógica pura: `rules.ts`, `progress.ts`, `confirmText.ts`, `tableOrder.ts`, `datetime.ts`, `pagination.ts`).
- SDUI: `types/sdui.ts`, `schemas/view.schema.ts` (Zod), `DynamicRenderer` recursivo (acepta `content` para el slot de la vista activa en el root), `componentRegistry`, `SduiContext` (`openModals`, `refreshKey`, `activeRow`, `executeAction`, `showToast(message, variant?)`, estado de shell: `viewId`, `viewTitle`, `theme`, `toggleTheme`, `sidebarCollapsed`, `toggleSidebar`, y paginación: `pagination` (mapa `targetId → {page, pageSize, totalItems}`) + `setPageState`), `notifyUiConfigSaved(viewId)` (tras guardar una config UI, recarga en silencio la vista actual o el navbar si el `viewId` guardado coincide, sin pantalla de carga), `api/http.ts`, `actions/messages.ts` (mensajes de éxito por método + `serverErrorMessage`), `components/core/navTargets.ts` (extracción compartida de `NAV_ITEM` → `{label, icon, targetViewId}`).
- Componentes core: `PAGE, FORM, INPUT, TEXTAREA` (valida `JSON.parse` + Zod en blur/submit, errores por campo vía `FormContext.errors`, `readOnly` con fallback a `activeRow` para el modal de vista, `formatToggle` reformatea pretty/minified con el switch), `SELECT` (estático/remoto/`multiple`), `CHECKBOX` (`variant: "switch"` = switch on/off con `onLabel`/`offLabel` e `icon` configurables desde el JSON, sin texto quemado), `TABLE` (`rowActions` por fila; `dropdownMenu` → `DropdownMenu` con separadores `{separator:true}`; `filterable` → filtro client-side; `sortable` → orden client-side por cabecera con ciclo asc→desc→sin orden, nulls al final y lógica pura en `tableOrder.ts` (testeada con vitest); `columnReorder` → reorden de columnas arrastrando las cabeceras con HTML5 DnD, orden por sesión, ambos default `false`; **fechas/horas ISO** → formato del sistema vía `Intl.DateTimeFormat` en `datetime.ts` (`dateStyle: medium` + `timeStyle: short` si incluye hora, zona local, sin corrimiento UTC en fechas puras; el filtro busca también el texto formateado); **modo paginado**: si existe `pagination[node.id]` en el contexto (sembrado por un `PAGINATION` con `targetId` = id de la tabla), consulta `?page=<p-1>&size=<s>`, espera `{items,totalItems,...}`, publica `totalItems` de vuelta, recarga al cambiar página/tamaño/`refreshKey` y degrada a array si el endpoint devuelve lista; `rowClick` → acción al clic en la fila; cadenas >80 truncadas; booleanos con ícono verde `fa-circle-check` / rojo `fa-circle-xmark`), `PAGINATION` (ventana de páginas lógica pura en `pagination.ts` —primera/actual/adyacentes/última con `…` y hueco de 1 mostrado como número—; botones con `FeedbackButton` + `fa-angles-*`/`fa-angle-*`, actual con `aria-current="page"`, info "Mostrando X-Y de Z resultados", selector `pageSizeOptions`, compacto "Página X de Y" bajo `sm`; liga su estado al `TABLE` con `targetId` vía `setPageState`, corrige `page > totalPages`, vuelve a página 1 al cambiar tamaño, sin `targetId` usa estado local y `action` opcional recibe `{page,pageSize,targetId}`), `BUTTON, TEXT, MODAL` (`icon`, `title`, `editTitle`; sin cierre por backdrop), `CONFIRM_MODAL` (icono + título centrados, descripción entre las dos líneas, `children` arbitrarios con `FormContext`, Confirmar/Cancelar; sin backdrop/Esc; `confirmationMode: "REQUIRE_TEXT"` + `requiredText`/`inputLabel`/`caseSensitive` = campo de frase que habilita Confirmar al coincidir, con lógica pura en `confirmText.ts`, y el ✗ es un `FeedbackButton` `pulse` que limpia el texto), `INPUT` (errores de campo bajo el campo con ícono; `indicator` de reglas → `rules.ts` puro + `RuleIndicator`, `requireAllRules` bloquea submit en `Form`), `DROPDOWN` (menú desplegable con click-outside, separadores y cursor de mano en opciones/trigger; separador sin cursor), `LISTBOX` (selector múltiple tipo lista con `searchable`/`clearable`/`max`/`min`, contador, errores bajo el control; integrado en `Form`: `initialValues`, payload con coerción numérica, `md:col-span-2` y validación `min`/`max`), `PROGRESS_BAR` (`value`/`max` → porcentaje (lógica pura en `progress.ts`), `variant`/`size`/`direction`/`label`/`showPercentage`/`animated`/`indeterminate` con keyframes en `index.css`), `LAYOUT` (contenedor flex `direction`/`gap`/`align`/`justify`/`wrap`/`stackOnMobile`, hijos sin divs extra, `md:col-span-2` en formularios), `NAVBAR` (shell desde la vista `navbar`: sidebar con marca/colapso/secciones/footer + header sticky con breadcrumb/título/selector móvil/tema; booleandos `collapsible`/`mobileNav`/`themeToggle` default `true`; exige hijos solo `NAV_ITEM`), `NAV_ITEM` (`label`/`icon`/`targetViewId` obligatorios, ejecuta `NAVIGATE`, estado activo por `viewId` del contexto; extraído con `navTargetsOf`).
- `Form`: precarga desde `activeRow`, `PUT /{id}` en edición, resuelve endpoints con template `{id}` (respeta `method` declarado, usado por clonar), bloquea submit con errores de campo y muestra `detail`/`errors` del ProblemDetail del servidor; tras guardar/aplicar notifica `notifyUiConfigSaved` con el `viewId` de la respuesta (si es la vista actual o el navbar, se recargan en silencio para que los cambios se vean sin navegar).
- `DropdownMenu`: se posiciona con `fixed` respecto al viewport (no hace crecer la tabla ni se recorta por su `overflow`), se voltea hacia arriba si no cabe abajo, se ajusta a los márgenes del viewport y cierra con click fuera; con scroll (ventana, tabla o documento) o resize **se reposiciona** en vez de cerrar (un scroll lateral del contenedor al abrir no lo cierra).
- `Textarea` `readOnly` + `json`: switch local **Mostrar JSON** con textos `onLabel`/`offLabel` configurables desde el JSON (sin texto quemado) y numeración de líneas en el modal de vista **y también al editar**; validación `json` en cada `change` con ícono `×` en el error y en la línea del gutter del error (sintaxis/estructura, fallback línea 1); widget de búsqueda flotante (↑/↓, contador `i/n`, Enter/Shift+Enter/Esc) que navega seleccionando coincidencias; barra de estado con toggle de búsqueda e indicador `Ln/Col` del cursor; fondos dark correctos en todas las variantes; `filePick: true` muestra un botón **Cargar archivo** que lee un `.json` desde disco al campo (formatea si `json: true`) dentro de un `FORM`.
- Flujos CRUD: crear (`POST`) / editar (`PUT /{id}` con fila activa) / eliminar (`CONFIRM_MODAL` → `DELETE /{id}`) con `REFRESH_DATA` + `CLOSE_MODAL`; sin `window.confirm` nativo. Al guardar una config UI se notifica `notifyUiConfigSaved` para que la vista actual o el navbar se recarguen en silencio si el guardado les corresponde.
- Vista admin `admin-configs-page`: tabla con filtro + clic en fila para ver la config (modal `TEXTAREA` solo lectura) + menú por fila (Ver/Editar/Clonar/Copiar/Descargar/Importar/·separator·/Eliminar), modales crear/editar (INPUT + switch `variant:"switch"` + TEXTAREA JSON con `formatToggle`; `FORM` con `applyLabel:"Aplicar"` = guardar sin cerrar el modal + formatear el JSON), clonar (`POST /{id}/clone`) y confirmar borrado; **importar** (`rowActions` con `OPEN_MODAL` + `payload.clearRow:true` → abre el modal `FORM` sin fila activa = INPUT módulo + TEXTAREA `filePick` JSON → `POST /import`; el backend valida parseo + esquema + `ConfigurationValidationService` antes de insertar como nueva versión, errores 400 con `errors` → banner del formulario; `clearRow` evita que el FORM intente `PUT /{id}` por el `activeRow` de la fila); acciones `COPY_CONFIG` (clipboard) y `DOWNLOAD_CONFIG` (blob `{viewId}.json`) con toast; sin columna `configuration` en la tabla.
- UX: **shell navbar construido desde JSON** (vista `navbar` cargada al arrancar con `GET /api/v1/ui/views/navbar`, validada con Zod y renderizada por `DynamicRenderer`; pantalla de carga y error con **Reintentar**; vista inicial = primer `NAV_ITEM`; sidebar colapsable con marca siempre visible y toggle en el borde derecho), dark/light (default del sistema + toggle persistido en `localStorage`), toast inferior derecho **apilado** (cola FIFO, máx. 3 visibles con temporizador individual, globo `+N` para los pendientes; rotación suave de la pila con FLIP — `useLayoutEffect` + Web Animations API, sin librerías — y salida hacia arriba en el sentido del flujo; variantes éxito/error; acciones `API` y `Form` muestran toast al completar — `successMessage` opcional de la acción o mensaje genérico por método — y toast de error con el detalle del servidor si fallan; el toast tiene animación de entrada/salida, barra de progreso restante y cierre con `×` por toast). Disparo: Axios con `validateStatus` default → cualquier **2xx** = toast de éxito, status no-2xx o red = toast de error; en `Form` los errores van al banner inline del modal (no al toast).
- Iconos: `iconClass()` en `frontend/src/components/core/icons.ts` normaliza toda clase `icon` leída del JSON — `fa-users`/`users` → `fa-solid ...`; `fa-solid fa-*`/`fas fa-*` se mantienen tal cual (FA6 sin estilo no aplica `font-family` y el glifo queda invisible). Se aplica en BUTTON, CHECKBOX (switch), MODAL, CONFIRM_MODAL, DROPDOWN (trigger/ítems) y TABLE (`rowActions` en línea).
- Feedback de clic: `FeedbackButton` en `frontend/src/components/core/feedback.tsx` — **por defecto** escala (`active:scale-[0.97]`, el "hundido" al hacer click) + ripple desde el punto del clic + cursor `pointer`, todo centralizado en el componente (no repartido en `className` de cada uso); configurable con `"feedback": "both" | "press" | "ripple" | "pulse" | "none"` (default `both`). Usado en BUTTON, FORM, MODAL, CONFIRM_MODAL, DROPDOWN (trigger/ítems), TABLE (`rowActions`), NAVBAR (colapsar/sidebar, selector móvil, tema) y NAV_ITEM; ripple en `index.css` (`.sdui-ripple`, `currentColor`) y pulsación en `index.css` (`.sdui-pulse-click`, usa la propiedad `scale` para no pisar `translate`/`transform`).

## 17.3. Documentación
- `AGENTS.md`: arquitectura objetivo + estado real (esta sección).
- `docs/DOCUMENTO_TECNICO.md`: estado técnico definitivo del PoC (stack, contratos SDUI, API, comportamiento FE, verificación).
- `README.md`: entrada principal; secciones de índice con enlaces (relativos): **Componentes SDUI**, **Plataforma (GUI)** y **Referencia**.
- `docs/components/*.md`: documentación modular por componente (18 archivos) con el mismo estándar: `Qué es y para qué sirve` → `Propiedades` (tabla tipo/requerido/default) → `Valores aceptados` → `Ejemplos` (JSON) → `Notas`. Al agregar un componente nuevo, crear su `.md` y enlazarlo desde la tabla del README.
- `docs/gui/*.md`: shell de la aplicación (`navbar.md`, `toast.md`) — mismo estándar; aplican a la UI implementada en `App.tsx` (el navbar viene del JSON de la vista `navbar`; los toasts no vienen del JSON).
- `docs/referencia/*.md`: contratos y convenciones (`tipos-de-datos.md` con tipos SDUI + modelos User/Product/Order, `iconos.md` con la convención FA) — mismo estándar.

# 18. Instrucciones para la IA que continúe el desarrollo

1. Leer este documento completo antes de cambiar código.
2. Revisar código existente antes de crear archivos.
3. No romper la separación core/módulos/componentes/adaptadores.
4. No introducir dependencias innecesarias.
5. Implementar por fases, manteniendo compilación.
6. Ejecutar pruebas/build tras cada etapa y reportar resultados reales.
7. Mantener sincronizados JSON Schema, modelos backend, tipos TS y Zod.
8. Si hay incompatibilidad de dependencias, resolverla explícitamente y documentarla.
9. Preferir la solución más simple, segura y mantenible dentro de esta arquitectura.
10. **Genericidad y reutilización primero (herencia/composición)**: los comportamientos y estilos transversales (cursor, feedback de clic, normalización de iconos, clases compartidas) se centralizan en componentes/utilidades reutilizables (`FeedbackButton`, `iconClass()`, `styles.ts`, registries) y se **componen** en cada uso; **nunca** se reparten copiando clases o lógica en los usos individuales. Antes de duplicar una clase o un comportamiento en varios archivos, extraerlo a una fuente única.

**Principio fundamental:** El core define mecanismos genéricos; los módulos definen negocio; los componentes SDUI definen capacidades de UI declarativa; las configuraciones JSON describen pantallas; el frontend interpreta mediante registries. La lógica de negocio, validación y autorización permanecen en backend.
