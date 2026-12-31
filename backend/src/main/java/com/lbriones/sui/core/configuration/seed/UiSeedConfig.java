package com.lbriones.sui.core.configuration.seed;

import com.lbriones.sui.core.configuration.service.UiConfigurationService;
import com.lbriones.sui.core.domain.configuration.ActionDefinition;
import com.lbriones.sui.core.domain.configuration.DataSourceDefinition;
import com.lbriones.sui.core.domain.configuration.UiNode;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Objects;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class UiSeedConfig {

    @Bean
    CommandLineRunner seedUiViews(UiConfigurationService service) {
        return args -> {
            publishIfMissing(service, userPage(), "users");
            publishIfMissing(service, productPage(), "products");
            publishIfMissing(service, orderPage(), "orders");
            publishIfMissing(service, adminConfigPage(), "admin");
            publishIfMissing(service, navbarPage(), "admin");
        };
    }

    private void publishIfMissing(UiConfigurationService service, ViewConfiguration view, String module) {
        try {
            var latest = service.findLatestRecord(view.viewId());
            if (latest.isPresent() && "ADMIN".equals(latest.get().source())) {
                return;
            }
            ViewConfiguration existing = service.getPublishedView(view.viewId());
            boolean unchanged = existing.layout() != null
                    && existing.layout().equals(view.layout())
                    && Objects.equals(existing.title(), view.title())
                    && Objects.equals(existing.schemaVersion(), view.schemaVersion());
            if (unchanged) {
                return;
            }
            int nextVersion = existing.configurationVersion() == null ? 2 : existing.configurationVersion() + 1;
            service.publish(
                    new ViewConfiguration(view.viewId(), view.title(), view.schemaVersion(), nextVersion, view.layout()),
                    module);
        } catch (NoSuchElementException | IllegalStateException e) {
            service.publish(view, module);
        }
    }

    private ViewConfiguration userPage() {
        UiNode layout = new UiNode("users-page-root", "PAGE",
                Map.of("title", "Usuarios", "description", "Gestiona los usuarios de la plataforma."),
                List.of(
                        new UiNode("users-create-btn", "BUTTON",
                                Map.of("label", "Nuevo usuario", "variant", "primary", "icon", "fa-solid fa-plus"),
                                null,
                                new ActionDefinition("OPEN_MODAL", null, null, null, null, "users-create-modal", null, null, null),
                                null),
                        new UiNode("users-table", "TABLE",
                                Map.of("title", "Usuarios registrados",
                                        "columns", List.of(
                                                Map.of("key", "id", "label", "ID"),
                                                Map.of("key", "firstName", "label", "Nombre"),
                                                Map.of("key", "lastName", "label", "Apellido"),
                                                Map.of("key", "email", "label", "Correo"),
                                                Map.of("key", "active", "label", "Activo"),
                                                Map.of("key", "createdAt", "label", "Fecha de alta"),
                                                Map.of("key", "role", "label", "Rol")
                                        ),
                                        "filterable", true,
                                        "dropdownMenu", true,
                                        "rowActions", List.of(
                                                Map.of("label", "Editar", "icon", "fa-solid fa-pen", "variant", "secondary",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "users-create-modal")),
                                                Map.of("separator", true),
                                                Map.of("label", "Eliminar", "icon", "fa-solid fa-trash", "variant", "danger",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "users-delete-modal"))
                                        )
                                ),
                                null, null, new DataSourceDefinition("users", "/api/v1/users", "GET")),
                        new UiNode("users-create-modal", "MODAL",
                                Map.of("title", "Nuevo usuario", "editTitle", "Editar usuario", "icon", "fa-solid fa-user-plus", "description", "Completa la información del usuario."),
                                List.of(
                                        new UiNode("user-form", "FORM",
                                                Map.of("submitLabel", "Guardar usuario"),
                                                List.of(
                                                        new UiNode("firstName", "INPUT", Map.of("name", "firstName", "label", "Nombre", "placeholder", "Ingrese nombre", "inputType", "TEXT", "required", true), null, null, null),
                                                        new UiNode("lastName", "INPUT", Map.of("name", "lastName", "label", "Apellido", "placeholder", "Ingrese apellido", "inputType", "TEXT", "required", true), null, null, null),
                                                        new UiNode("email", "INPUT", Map.of("name", "email", "label", "Correo electrónico", "placeholder", "correo@ejemplo.com", "inputType", "EMAIL", "required", true), null, null, null),
                                                        new UiNode("role", "SELECT", Map.of("name", "role", "label", "Rol", "required", true, "options", List.of(Map.of("label", "Administrador", "value", "ADMIN"), Map.of("label", "Usuario", "value", "USER"), Map.of("label", "Super Administrador", "value", "SUPER_ADMIN"))), null, null, null),
                                                        new UiNode("createdAt", "INPUT", Map.of("name", "createdAt", "label", "Fecha de alta", "inputType", "DATE", "required", true), null, null, null),
                                                        new UiNode("password", "INPUT", Map.of("name", "password", "label", "Contraseña", "placeholder", "Ingrese contraseña", "inputType", "PASSWORD", "required", true), null, null, null),
                                                        new UiNode("active", "CHECKBOX", Map.of("name", "active", "label", "Usuario activo", "defaultValue", true), null, null, null)
                                                ),
                                                new ActionDefinition("API", "users.save", "/api/v1/users", "POST", null, null, null, null, null),
                                                null)
                                ),
                                new ActionDefinition("CLOSE_MODAL", null, null, null, null, "users-create-modal", null, null, null),
                                null),
                        new UiNode("users-delete-modal", "CONFIRM_MODAL",
                                Map.of(
                                        "title", "Eliminar usuario",
                                        "icon", "fa-solid fa-trash",
                                        "description", "Esta acción no se puede deshacer. Confirma para eliminar el registro seleccionado.",
                                        "confirmLabel", "Eliminar",
                                        "cancelLabel", "Cancelar",
                                        "variant", "danger"
                                ),
                                null,
                                new ActionDefinition("API", "users.delete", "/api/v1/users/{id}", "DELETE", null, null, null, null, null),
                                null)
                ),
                null, null);
        return new ViewConfiguration("users-page", "Gestión de usuarios", "1.0", 1, layout);
    }

    private ViewConfiguration productPage() {
        UiNode layout = new UiNode("products-page-root", "PAGE",
                Map.of("title", "Productos", "description", "Administra el catálogo de productos."),
                List.of(
                        new UiNode("products-create-btn", "BUTTON",
                                Map.of("label", "Nuevo producto", "variant", "primary", "icon", "fa-solid fa-plus"),
                                null,
                                new ActionDefinition("OPEN_MODAL", null, null, null, null, "products-create-modal", null, null, null),
                                null),
                        new UiNode("products-table", "TABLE",
                                Map.of("title", "Productos registrados",
                                        "columns", List.of(
                                                Map.of("key", "id", "label", "ID"),
                                                Map.of("key", "name", "label", "Nombre"),
                                                Map.of("key", "description", "label", "Descripción"),
                                                Map.of("key", "price", "label", "Precio"),
                                                Map.of("key", "stock", "label", "Stock")
                                        ),
                                        "rowActions", List.of(
                                                Map.of("label", "Editar", "icon", "fa-solid fa-pen", "variant", "secondary",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "products-create-modal")),
                                                Map.of("label", "Eliminar", "icon", "fa-solid fa-trash", "variant", "danger",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "products-delete-modal"))
                                        )
                                ),
                                null, null, new DataSourceDefinition("products", "/api/v1/products", "GET")),
                        new UiNode("products-create-modal", "MODAL",
                                Map.of("title", "Nuevo producto", "editTitle", "Editar producto", "icon", "fa-solid fa-box-open", "description", "Completa la información del producto."),
                                List.of(
                                        new UiNode("product-form", "FORM",
                                                Map.of("submitLabel", "Guardar producto"),
                                                List.of(
                                                        new UiNode("name", "INPUT", Map.of("name", "name", "label", "Nombre", "placeholder", "Nombre del producto", "inputType", "TEXT", "required", true), null, null, null),
                                                        new UiNode("description", "INPUT", Map.of("name", "description", "label", "Descripción", "placeholder", "Descripción del producto", "inputType", "TEXT", "required", false), null, null, null),
                                                        new UiNode("price", "INPUT", Map.of("name", "price", "label", "Precio", "inputType", "NUMBER", "required", true), null, null, null),
                                                        new UiNode("stock", "INPUT", Map.of("name", "stock", "label", "Stock", "inputType", "NUMBER", "required", true), null, null, null)
                                                ),
                                                new ActionDefinition("API", "products.save", "/api/v1/products", "POST", null, null, null, null, null),
                                                null)
                                ),
                                new ActionDefinition("CLOSE_MODAL", null, null, null, null, "products-create-modal", null, null, null),
                                null),
                        new UiNode("products-delete-modal", "CONFIRM_MODAL",
                                Map.of(
                                        "title", "Eliminar producto",
                                        "icon", "fa-solid fa-trash",
                                        "description", "Esta acción no se puede deshacer. Confirma para eliminar el registro seleccionado.",
                                        "confirmLabel", "Eliminar",
                                        "cancelLabel", "Cancelar",
                                        "variant", "danger"
                                ),
                                null,
                                new ActionDefinition("API", "products.delete", "/api/v1/products/{id}", "DELETE", null, null, null, null, null),
                                null)
                ),
                null, null);
        return new ViewConfiguration("products-page", "Gestión de productos", "1.0", 1, layout);
    }

    private ViewConfiguration orderPage() {
        UiNode layout = new UiNode("orders-page-root", "PAGE",
                Map.of("title", "Órdenes", "description", "Crea y consulta órdenes asociadas a usuarios y productos."),
                List.of(
                        new UiNode("orders-create-btn", "BUTTON",
                                Map.of("label", "Nueva orden", "variant", "primary", "icon", "fa-solid fa-plus"),
                                null,
                                new ActionDefinition("OPEN_MODAL", null, null, null, null, "orders-create-modal", null, null, null),
                                null),
                        new UiNode("orders-table", "TABLE",
                                Map.of("title", "Órdenes registradas",
                                        "columns", List.of(
                                                Map.of("key", "id", "label", "ID"),
                                                Map.of("key", "orderNumber", "label", "Número"),
                                                Map.of("key", "orderDate", "label", "Fecha"),
                                                Map.of("key", "status", "label", "Estado"),
                                                Map.of("key", "total", "label", "Total"),
                                                Map.of("key", "userId", "label", "Usuario (ID)"),
                                                Map.of("key", "productIds", "label", "Productos (IDs)")
                                        ),
                                        "rowActions", List.of(
                                                Map.of("label", "Editar", "icon", "fa-solid fa-pen", "variant", "secondary",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "orders-create-modal")),
                                                Map.of("label", "Eliminar", "icon", "fa-solid fa-trash", "variant", "danger",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "orders-delete-modal"))
                                        )
                                ),
                                null, null, new DataSourceDefinition("orders", "/api/v1/orders", "GET")),
                        new UiNode("orders-create-modal", "MODAL",
                                Map.of("title", "Nueva orden", "editTitle", "Editar orden", "icon", "fa-solid fa-file-circle-plus", "description", "Selecciona el usuario y los productos de la orden."),
                                List.of(
                                        new UiNode("order-form", "FORM",
                                                Map.of("submitLabel", "Guardar orden"),
                                                List.of(
                                                        new UiNode("orderNumber", "INPUT", Map.of("name", "orderNumber", "label", "Número de orden", "placeholder", "ORD-001", "inputType", "TEXT", "required", true), null, null, null),
                                                        new UiNode("orderDate", "INPUT", Map.of("name", "orderDate", "label", "Fecha de orden", "inputType", "DATETIME", "required", true), null, null, null),
                                                        new UiNode("status", "SELECT", Map.of("name", "status", "label", "Estado", "required", true, "options", List.of(Map.of("label", "Pendiente", "value", "PENDING"), Map.of("label", "Aprobada", "value", "APPROVED"), Map.of("label", "Cerrada", "value", "CLOSED"))), null, null, null),
                                                        new UiNode("total", "INPUT", Map.of("name", "total", "label", "Total", "inputType", "NUMBER", "required", true), null, null, null),
                                                        new UiNode("userId", "SELECT", Map.of(
                                                                "name", "userId",
                                                                "label", "Usuario",
                                                                "required", true,
                                                                "dataSource", Map.of(
                                                                        "endpoint", "/api/v1/users",
                                                                        "valueField", "id",
                                                                        "labelTemplate", "{firstName} {lastName} ({email})"
                                                                )
                                                        ), null, null, null),
                                                        new UiNode("productIds", "SELECT", Map.of(
                                                                "name", "productIds",
                                                                "label", "Productos",
                                                                "required", true,
                                                                "multiple", true,
                                                                "dataSource", Map.of(
                                                                        "endpoint", "/api/v1/products",
                                                                        "valueField", "id",
                                                                        "labelTemplate", "{name} (stock: {stock})"
                                                                )
                                                        ), null, null, null)
                                                ),
                                                new ActionDefinition("API", "orders.save", "/api/v1/orders", "POST", null, null, null, null, null),
                                                null)
                                ),
                                new ActionDefinition("CLOSE_MODAL", null, null, null, null, "orders-create-modal", null, null, null),
                                null),
                        new UiNode("orders-delete-modal", "CONFIRM_MODAL",
                                Map.of(
                                        "title", "Eliminar orden",
                                        "icon", "fa-solid fa-trash",
                                        "description", "Esta acción no se puede deshacer. Confirma para eliminar el registro seleccionado.",
                                        "confirmLabel", "Eliminar",
                                        "cancelLabel", "Cancelar",
                                        "variant", "danger"
                                ),
                                null,
                                new ActionDefinition("API", "orders.delete", "/api/v1/orders/{id}", "DELETE", null, null, null, null, null),
                                null)
                ),
                null, null);
        return new ViewConfiguration("orders-page", "Gestión de órdenes", "1.0", 1, layout);
    }

    private ViewConfiguration adminConfigPage() {
        UiNode layout = new UiNode("admin-configs-page-root", "PAGE",
                Map.of("title", "Configuraciones UI", "description", "Visualiza, crea, edita, clona, copia, descarga y elimina las configuraciones JSON de las vistas."),
                List.of(
                        new UiNode("admin-configs-create-btn", "BUTTON",
                                Map.of("label", "Nueva configuración", "variant", "primary", "icon", "fa-solid fa-plus"),
                                null,
                                new ActionDefinition("OPEN_MODAL", null, null, null, null, "admin-config-create-modal", null, null, null),
                                null),
                        new UiNode("admin-configs-table", "TABLE",
                                Map.of("title", "Configuraciones registradas",
                                        "filterable", true,
                                        "dropdownMenu", true,
                                        "sortable", true,
                                        "columnReorder", true,
                                        "rowClick", Map.of("type", "OPEN_MODAL", "targetId", "admin-config-view-modal"),
                                        "columns", List.of(
                                                Map.of("key", "id", "label", "ID"),
                                                Map.of("key", "viewId", "label", "Vista"),
                                                Map.of("key", "module", "label", "Módulo"),
                                                Map.of("key", "schemaVersion", "label", "Schema"),
                                                Map.of("key", "configurationVersion", "label", "Versión"),
                                                Map.of("key", "status", "label", "Estado"),
                                                Map.of("key", "source", "label", "Origen"),
                                                Map.of("key", "updatedAt", "label", "Actualizada")
                                        ),
                                        "rowActions", List.of(
                                                Map.of("label", "Ver", "icon", "fa-solid fa-eye", "variant", "secondary",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "admin-config-view-modal")),
                                                Map.of("label", "Editar", "icon", "fa-solid fa-pen", "variant", "secondary",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "admin-config-create-modal")),
                                                Map.of("label", "Clonar", "icon", "fa-solid fa-clone", "variant", "secondary",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "admin-config-clone-modal")),
                                                Map.of("label", "Copiar", "icon", "fa-solid fa-copy", "variant", "secondary",
                                                        "action", Map.of("type", "COPY_CONFIG")),
                                                Map.of("label", "Descargar", "icon", "fa-solid fa-download", "variant", "secondary",
                                                        "action", Map.of("type", "DOWNLOAD_CONFIG")),
                                                Map.of("label", "Importar", "icon", "fa-solid fa-file-import", "variant", "secondary",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "admin-config-import-modal",
                                                                "payload", Map.of("clearRow", true))),
                                                Map.of("separator", true),
                                                Map.of("label", "Eliminar", "icon", "fa-solid fa-trash", "variant", "danger",
                                                        "action", Map.of("type", "OPEN_MODAL", "targetId", "admin-config-delete-modal"))
                                        )
                                ),
                                null, null, new DataSourceDefinition("admin-configs", "/api/v1/ui/admin/configurations", "GET")),
                        new UiNode("admin-configs-pagination", "PAGINATION",
                                Map.of("targetId", "admin-configs-table",
                                        "pageSize", 10,
                                        "pageSizeOptions", List.of(10, 15, 20),
                                        "showFirstLast", true,
                                        "showPreviousNext", true,
                                        "showPageNumbers", true,
                                        "showResultsInfo", true),
                                null, null, null),
                        new UiNode("admin-config-view-modal", "MODAL",
                                Map.of("title", "Configuración de vista", "icon", "fa-solid fa-eye",
                                        "description", "Solo lectura. Usa Copiar o Descargar desde el menú para exportarla."),
                                List.of(
                                        new UiNode("admin-config-view-text", "TEXTAREA",
                                                Map.of("name", "configuration", "label", "Configuración JSON", "readOnly", true, "json", true, "rows", 20, "onLabel", "FORMATTED", "offLabel", "RAW"),
                                                null, null, null),
                                        new UiNode("admin-config-view-close", "BUTTON",
                                                Map.of("label", "Cerrar", "variant", "secondary", "icon", "fa-solid fa-xmark", "htmlType", "button"),
                                                null,
                                                new ActionDefinition("CLOSE_MODAL", null, null, null, null, "admin-config-view-modal", null, null, null),
                                                null)
                                ),
                                new ActionDefinition("CLOSE_MODAL", null, null, null, null, "admin-config-view-modal", null, null, null),
                                null),
                        new UiNode("admin-config-create-modal", "MODAL",
                                Map.of("title", "Nueva configuración", "editTitle", "Editar configuración", "icon", "fa-solid fa-code",
                                        "description", "Edita el esqueleto precargado o pega el JSON de la vista. Se validará antes de guardar."),
                                List.of(
                                        new UiNode("admin-config-form", "FORM",
                                                Map.of("submitLabel", "Guardar configuración", "applyLabel", "Aplicar"),
                                                List.of(
                                                        new UiNode("module", "INPUT", Map.of("name", "module", "label", "Módulo", "placeholder", "users / products / orders / admin", "inputType", "TEXT", "required", true), null, null, null),
                                                        new UiNode("formatJson", "CHECKBOX", Map.of("name", "formatJson", "label", "Mostrar JSON", "variant", "switch", "defaultValue", true, "onLabel", "FORMATTED", "offLabel", "RAW", "icon", "fa-solid fa-code"), null, null, null),
                                                        new UiNode("configuration", "TEXTAREA", Map.of("name", "configuration", "label", "Configuración JSON", "placeholder", "{ \"viewId\": \"...\", \"schemaVersion\": \"1.0\", \"layout\": { ... } }", "required", true, "json", true, "jsonSchema", "view", "rows", 18, "formatToggle", "formatJson",
                                                                "defaultValue", "{\n  \"viewId\": \"mi-nueva-vista\",\n  \"title\": \"Nueva vista\",\n  \"schemaVersion\": \"1.0\",\n  \"configurationVersion\": 1,\n  \"layout\": {\n    \"id\": \"root\",\n    \"type\": \"PAGE\",\n    \"properties\": {},\n    \"children\": []\n  }\n}"), null, null, null)
                                                ),
                                                new ActionDefinition("API", "admin.configs.save", "/api/v1/ui/admin/configurations", "POST", null, null, null, null, null),
                                                null)
                                ),
                                new ActionDefinition("CLOSE_MODAL", null, null, null, null, "admin-config-create-modal", null, null, null),
                                null),
                        new UiNode("admin-config-clone-modal", "MODAL",
                                Map.of("title", "Clonar configuración", "icon", "fa-solid fa-clone",
                                        "description", "Indica el viewId de la nueva vista. La configuración se copiará como una nueva versión."),
                                List.of(
                                        new UiNode("admin-clone-form", "FORM",
                                                Map.of("submitLabel", "Clonar"),
                                                List.of(
                                                        new UiNode("targetViewId", "INPUT", Map.of("name", "targetViewId", "label", "Nuevo viewId", "placeholder", "mi-nueva-vista", "inputType", "TEXT", "required", true), null, null, null)
                                                ),
                                                new ActionDefinition("API", "admin.configs.clone", "/api/v1/ui/admin/configurations/{id}/clone", "POST", null, null, null, null, null),
                                                null)
                                ),
                                new ActionDefinition("CLOSE_MODAL", null, null, null, null, "admin-config-clone-modal", null, null, null),
                                null),
                        new UiNode("admin-config-import-modal", "MODAL",
                                Map.of("title", "Importar configuración", "icon", "fa-solid fa-file-import",
                                        "description", "Carga un archivo JSON o pega el contenido de una configuración exportada. Se validará antes de importar."),
                                List.of(
                                        new UiNode("admin-import-form", "FORM",
                                                Map.of("submitLabel", "Importar"),
                                                List.of(
                                                        new UiNode("import-module", "INPUT", Map.of("name", "module", "label", "Módulo", "placeholder", "users / products / orders / admin", "inputType", "TEXT", "required", true), null, null, null),
                                                        new UiNode("import-file-content", "TEXTAREA", Map.of("name", "fileContent", "label", "Configuración JSON", "placeholder", "{ \"viewId\": \"...\", \"schemaVersion\": \"1.0\", \"layout\": { ... } }", "required", true, "json", true, "jsonSchema", "view", "rows", 16, "filePick", true), null, null, null)
                                                ),
                                                new ActionDefinition("API", "admin.configs.import", "/api/v1/ui/admin/configurations/import", "POST", null, null, null, null, "Configuración importada correctamente."),
                                                null)
                                ),
                                new ActionDefinition("CLOSE_MODAL", null, null, null, null, "admin-config-import-modal", null, null, null),
                                null),
                        new UiNode("admin-config-delete-modal", "CONFIRM_MODAL",
                                Map.of(
                                        "title", "Eliminar configuración",
                                        "icon", "fa-solid fa-trash",
                                        "description", "Esta acción no se puede deshacer. Escribe la palabra de confirmación para eliminar la configuración seleccionada.",
                                        "confirmLabel", "Eliminar",
                                        "cancelLabel", "Cancelar",
                                        "variant", "danger",
                                        "confirmationMode", "REQUIRE_TEXT",
                                        "requiredText", "eliminar",
                                        "inputLabel", "Escribe \"eliminar\" para confirmar"
                                ),
                                null,
                                new ActionDefinition("API", "admin.configs.delete", "/api/v1/ui/admin/configurations/{id}", "DELETE", null, null, null, null, null),
                                null)
                ),
                null, null);
        return new ViewConfiguration("admin-configs-page", "Configuración de vistas", "1.0", 1, layout);
    }

    private ViewConfiguration navbarPage() {
        UiNode layout = new UiNode("app-navbar", "NAVBAR",
                Map.of("brandIcon", "fa-solid fa-layer-group",
                        "brandTitle", "SDUI Platform",
                        "brandSubtitle", "Framework PoC",
                        "sectionLabel", "Secciones",
                        "breadcrumbRoot", "Plataforma",
                        "footerTitle", "Renderizado por JSON",
                        "footerDescription", "La vista se construye desde la configuración publicada por el backend.",
                        "collapsible", true,
                        "mobileNav", true,
                        "themeToggle", true),
                List.of(
                        new UiNode("nav-users", "NAV_ITEM",
                                Map.of("label", "Usuarios", "icon", "fa-solid fa-users", "targetViewId", "users-page"),
                                null, null, null),
                        new UiNode("nav-products", "NAV_ITEM",
                                Map.of("label", "Productos", "icon", "fa-solid fa-box", "targetViewId", "products-page"),
                                null, null, null),
                        new UiNode("nav-orders", "NAV_ITEM",
                                Map.of("label", "Órdenes", "icon", "fa-solid fa-file-invoice", "targetViewId", "orders-page"),
                                null, null, null),
                        new UiNode("nav-admin", "NAV_ITEM",
                                Map.of("label", "Configuraciones", "icon", "fa-solid fa-sliders", "targetViewId", "admin-configs-page"),
                                null, null, null)
                ),
                null, null);
        return new ViewConfiguration("navbar", "Shell de navegación", "1.0", 1, layout);
    }
}
