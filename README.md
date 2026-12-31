# SDUI Platform

> **Framework genérico de Server-Driven UI (PoC).** El backend describe las pantallas en JSON declarativo, lo valida contra un catálogo de componentes y lo sirve desde la base de datos; el frontend interpreta ese JSON con un motor de renderizado dinámico. Los módulos de negocio se agregan sin tocar el core.

<div align="center">

![Java 17](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot 4.0.11](https://img.shields.io/badge/Spring_Boot-4.0.11-6DB33F?logo=springboot&logoColor=white)
![Maven](https://img.shields.io/badge/Maven-3-C71A36?logo=apachemaven&logoColor=white)
![MySQL 8.0](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript 7](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Zod 4](https://img.shields.io/badge/Zod-4-3E67B1?logo=zod&logoColor=white)
![Estado PoC](https://img.shields.io/badge/estado-PoC-orange)
![Arquitectura MVC por funcionalidades](https://img.shields.io/badge/arquitectura-MVC%20por%20funcionalidades-8A2BE2)
[![Documentación](https://img.shields.io/badge/docs-documento_t%C3%A9cnico-2ea44f)](docs/DOCUMENTO_TECNICO.md)

</div>

---

## Descripción

SDUI Platform es un framework **agnóstico al dominio**: las interfaces se definen como configuraciones JSON (persistidas y versionadas en la base de datos) y se renderizan en el frontend mediante un registro de componentes. El backend valida la configuración antes de publicarla; el frontend la valida con Zod antes de renderizarla.

El PoC demuestra la genericidad con **tres módulos de negocio** (`users`, `products`, `orders`) sobre el mismo core, más una **interfaz de administración** para crear, editar, clonar y eliminar configuraciones de vista.

## Cómo funciona

```text
  Frontend                                Backend
     |                                      |
     |  GET /api/v1/ui/views/{viewId}       |
     |------------------------------------->|
     |                                      |--> configuración JSON (BD)
     |                                      |--> validación (estructura + semántica)
     |<-------------------------------------|    ViewConfiguration
     |-- Zod --> DynamicRenderer --> ComponentRegistry --> UI
     |-- ActionExecutor --> ActionRegistry --> API de negocio (/api/v1/...)
     |                                      |--> caso de uso del módulo
     |                                      |--> validación de dominio --> persistencia
```

## Stack tecnológico

| Capa | Tecnologías |
|---|---|
| Backend | Java 17 · Spring Boot 4.0.11 · Spring Data JPA · Hibernate · Jackson · Lombok · ProblemDetail |
| Base de datos | MySQL 8 (contenedor Docker) · esquema creado por Hibernate (`ddl-auto`) |
| Frontend | React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS 4 · Font Awesome |
| Cliente/validación | Axios · TanStack Query (instalado) · Zod 4 |
| Calidad | oxlint · `mvnw compile` · `npm run build` |

## Requisitos

- **Java 17+** y **Maven** (o usar el wrapper `./mvnw` incluido)
- **Node.js 20+** y npm
- **Docker** (para levantar MySQL 8)

## Puesta en marcha

### 1. Base de datos

```bash
docker run -d --name mysql-db \
  -e MYSQL_ROOT_PASSWORD=root123 \
  -e MYSQL_DATABASE=suipoc \
  -p 3306:3306 \
  -v mysql_data:/var/lib/mysql \
  mysql:8.0
```

### 2. Backend

```bash
cp backend/.envExample backend/.env   # ajusta credenciales si es necesario
cd backend
./mvnw spring-boot:run
```

- API disponible en `http://localhost:8080` (base `/api/v1`).
- Al arrancar: Hibernate crea el esquema y el **seed publica 4 vistas demo** (`users-page`, `products-page`, `orders-page`, `admin-configs-page`).
- ⚠️ `ddl-auto=create-drop` (PoC): el esquema se regenera en cada arranque; los datos no persisten entre reinicios.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

- Interfaz en `http://localhost:5173`; el dev server hace proxy de `/api` hacia `:8080`.

### Verificación rápida

```bash
curl http://localhost:8080/api/v1/ui/views/users-page   # 200 con la vista en JSON
```

```bash
# builds de referencia
cd backend  && ./mvnw -q -DskipTests compile
cd frontend && npm run build && npm run lint
```

## Estructura del repositorio

```text
SDUI_PLATFORM/
├── backend/                          # Monolito modular MVC por funcionalidades (módulo Maven único)
│   └── src/main/java/com/lbriones/sui/
│       ├── core/                     # dominio, validación, puertos, registries, engines
│       ├── components/               # catálogo de componentes SDUI (PAGE, FORM, TABLE, ...)
│       ├── modules/                  # users, products, orders (dominio + puertos, sin JPA)
│       └── adapters/
│           ├── in/web/               # controllers REST, DTOs, CORS, ProblemDetail
│           └── out/                  # persistencia JPA + seed de configuraciones UI
├── frontend/
│   └── src/
│       ├── actions/                  # mensajes de éxito/error de acciones
│       ├── api/                      # cliente HTTP + acceso a vistas
│       ├── components/
│       │   ├── core/                 # componentes SDUI (Button, Table, Form, Textarea, ...)
│       │   ├── registry/             # registry de componentes (type -> componente)
│       │   └── DynamicRenderer/      # render recursivo del árbol JSON
│       ├── schemas/                  # esquemas Zod de configuración
│       ├── types/                    # contratos TypeScript
│       └── App.tsx                   # fetch del navbar/vista, tema, toasts, executeAction
├── docs/
│   ├── DOCUMENTO_TECNICO.md         # estado técnico definitivo del PoC
│   ├── components/                  # doc de cada componente SDUI (18 archivos)
│   ├── gui/                         # shell de la app: navbar, toast
│   └── referencia/                  # tipos de datos registrados, iconos
└── AGENTS.md                         # arquitectura y guía de implementación
```

## Funcionalidades

- **Vistas SDUI en JSON**: publicadas desde el backend, versionadas (`configurationVersion`) con origen `SEED`/`ADMIN`; el seed respeta las ediciones del admin. Incluye la vista `navbar` que define el shell (sidebar + header) como cualquier otra configuración.
- **Catálogo de componentes** en backend (contratos + validadores) y frontend (registry con fallback para tipos desconocidos).
- **Acciones controladas**: `API`, `NAVIGATE`, `OPEN_MODAL`, `CLOSE_MODAL`, `REFRESH_DATA`, `COPY_CONFIG`, `DOWNLOAD_CONFIG`; con `successMessage` opcional y toasts de éxito/error.
- **CRUD de módulo** para `users`, `products` y `orders`, más casos no-CRUD (clonar configuración).
- **Admin de configuraciones**: crear/editar JSON con validación, clonar, descargar, copiar y eliminar con confirmación; menú por fila con separadores (Ver/Editar/Clonar/Copiar/Descargar/Eliminar).
- **Formularios**: `Guardar` cierra el modal; `Aplicar` (`applyLabel`) envía **sin cerrar**, reformatea el JSON y refresca datos.
- **Validación en ambos extremos**: estructura + semántica + límites de árbol en backend; Zod en frontend antes de renderizar.
- **UX**: modo claro/oscuro, sidebar colapsable, modal/confirm sin alertas nativos, textarea JSON con formato, búsqueda y números de línea, switch sin texto ni icono quemados (todo sale del JSON), **feedback de clic en botones** (escala + ripple por defecto, configurable con `feedback`) y **toasts apilados** (máx. 3 + globo `+N`) animados con barra de progreso y cierre `×`.
- **Documentación modular**: índice en este README → `docs/components/`, `docs/gui/` y `docs/referencia/` con el mismo estándar (enlaces relativos).

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/v1/ui/views/{viewId}` | Configuración publicada de una vista |
| `GET/POST` | `/api/v1/ui/admin/configurations` | Listar / crear configuraciones |
| `PUT/DELETE` | `/api/v1/ui/admin/configurations/{id}` | Editar / eliminar |
| `POST` | `/api/v1/ui/admin/configurations/{id}/clone` | Clonar |
| `GET/POST` | `/api/v1/{users\|products\|orders}` | Listar / crear registros |
| `PUT/DELETE` | `/api/v1/{users\|products\|orders}/{id}` | Editar / eliminar registro |

## Componentes SDUI

Catálogo de componentes que el backend valida y el frontend renderiza. Cada componente tiene su propia documentación con **qué es, para qué sirve, propiedades, valores aceptados y ejemplos**. Los enlaces son relativos al archivo `README.md`, por lo que funcionan desde cualquier ubicación del repositorio:

| Componente | Descripción | Documentación |
|---|---|---|
| `PAGE` | Contenedor raíz de la vista (título + descripción) | [docs/components/page.md](docs/components/page.md) |
| `LAYOUT` | Contenedor flex: agrupa hijos en fila/columna con gap, alineación y justificación | [docs/components/layout.md](docs/components/layout.md) |
| `TEXT` | Texto estático (título, subtítulo o cuerpo) | [docs/components/text.md](docs/components/text.md) |
| `BUTTON` | Botón con acción declarativa | [docs/components/button.md](docs/components/button.md) |
| `INPUT` | Campo de entrada (texto, email, número, fecha, ...) | [docs/components/input.md](docs/components/input.md) |
| `TEXTAREA` | Campo multilinea con modo JSON (validación, numeración, búsqueda) | [docs/components/textarea.md](docs/components/textarea.md) |
| `SELECT` | Selección simple o múltiple, estática o remota | [docs/components/select.md](docs/components/select.md) |
| `LISTBOX` | Selector múltiple tipo lista con búsqueda, límites y contador | [docs/components/listbox.md](docs/components/listbox.md) |
| `CHECKBOX` | Casilla booleana o switch configurable | [docs/components/checkbox.md](docs/components/checkbox.md) |
| `TABLE` | Listado tabular con columnas, filtro, acciones por fila y orden/reorden de columnas opcionales | [docs/components/table.md](docs/components/table.md) |
| `FORM` | Formulario con envío (`Guardar`) y `Aplicar` controlados | [docs/components/form.md](docs/components/form.md) |
| `MODAL` | Diálogo overlay con hijos arbitrarios | [docs/components/modal.md](docs/components/modal.md) |
| `CONFIRM_MODAL` | Diálogo de confirmación que ejecuta una acción (opcional: exigir frase) | [docs/components/confirm-modal.md](docs/components/confirm-modal.md) |
| `DROPDOWN` | Menú desplegable reutilizable | [docs/components/dropdown.md](docs/components/dropdown.md) |
| `PROGRESS_BAR` | Barra de progreso determinada/indeterminada con porcentaje | [docs/components/progress-bar.md](docs/components/progress-bar.md) |
| `NAVBAR` | Shell de navegación: sidebar (marca, secciones, colapso) + header sticky (breadcrumb, título, móvil, tema) | [docs/components/navbar.md](docs/components/navbar.md) |
| `NAV_ITEM` | Sección del navbar: etiqueta, ícono y vista destino con estado activo | [docs/components/nav-item.md](docs/components/nav-item.md) |
| `PAGINATION` | Paginación server-side compartida con TABLE: primera/anterior/ventana/siguiente/última, info de registros y selector de tamaño | [docs/components/pagination.md](docs/components/pagination.md) |

> Estándar de cada documento: `Qué es y para qué sirve` → `Propiedades` (tabla: tipo, requerido, default) → `Valores aceptados` → `Ejemplos` (JSON listo para pegar) → `Notas`.

## Plataforma (GUI)

Piezas del **shell de la aplicación**. El `navbar` se describe en JSON (vista `navbar` publicada por el backend) y se renderiza con el mismo motor que el resto de componentes; los toasts son infraestructura del frontend:

| Elemento | Descripción | Documentación |
|---|---|---|
| `navbar` | Shell desde JSON: sidebar con secciones + header sticky (breadcrumb, título, selector móvil, tema, colapso) | [docs/gui/navbar.md](docs/gui/navbar.md) |
| `toast` | Notificación flotante de resultado de acciones (éxito/error, barra de progreso, cierre) | [docs/gui/toast.md](docs/gui/toast.md) |

## Referencia

Contratos de datos y convenciones transversales que aplican a todos los componentes y vistas:

| Documento | Descripción | Documentación |
|---|---|---|
| Tipos de datos registrados | Contratos SDUI (`ViewConfiguration`, `UiNode`, `ActionDefinition`, `DataSourceDefinition`, registro BD) + modelos de negocio (`User`, `Product`, `Order`) con endpoints y enums | [docs/referencia/tipos-de-datos.md](docs/referencia/tipos-de-datos.md) |
| Iconos | Convención Font Awesome 6: propiedad `icon`, formato `fa-solid fa-*` y catálogo en uso | [docs/referencia/iconos.md](docs/referencia/iconos.md) |

## Documentación

- **Índice**: esta página — [Componentes SDUI](#componentes-sdui), [Plataforma (GUI)](#plataforma-gui) y [Referencia](#referencia).
- **[docs/DOCUMENTO_TECNICO.md](docs/DOCUMENTO_TECNICO.md)** — estado técnico definitivo: contratos SDUI, API, comportamiento del frontend y verificación.
- **[AGENTS.md](AGENTS.md)** — arquitectura completa, reglas obligatorias y guía para continuar el desarrollo.
