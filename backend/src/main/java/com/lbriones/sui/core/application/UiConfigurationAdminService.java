package com.lbriones.sui.core.application;

import com.lbriones.sui.core.domain.configuration.UiConfigurationRecord;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import com.lbriones.sui.core.ports.UiConfigurationPort;
import com.lbriones.sui.core.validation.ValidationException;
import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UiConfigurationAdminService {
    private static final String SOURCE_ADMIN = "ADMIN";

    private final UiConfigurationPort port;
    private final ConfigurationValidationService validationService;

    public List<UiConfigurationRecord> list() {
        return port.findAll();
    }

    public PagedResult<UiConfigurationRecord> listPage(int page, int size) {
        return port.findPage(page, size);
    }

    public UiConfigurationRecord get(Long id) {
        return port.findById(id)
                .orElseThrow(() -> new NoSuchElementException("No existe la configuracion: " + id));
    }

    public UiConfigurationRecord create(ViewConfiguration configuration, String module) {
        validationService.validate(configuration);
        return port.insert(configuration, module, SOURCE_ADMIN);
    }

    public UiConfigurationRecord update(Long id, ViewConfiguration configuration, String module) {
        validationService.validate(configuration);
        return port.update(id, configuration, module, SOURCE_ADMIN);
    }

    public void delete(Long id) {
        get(id);
        port.deleteById(id);
    }

    public UiConfigurationRecord clone(ViewConfiguration copy, String module) {
        validationService.validate(copy);
        return port.insert(copy, module, SOURCE_ADMIN);
    }

    public ImportConfigResponse validateImport(ImportConfigRequest request) {
        if (request.fileContent == null || request.fileContent.isBlank()) {
            return new ImportConfigResponse(false, "El archivo JSON está vacío o es nulo", null, null, "El archivo JSON está vacío");
        }
        try {
            var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            var config = mapper.readValue(request.fileContent, com.lbriones.sui.core.domain.configuration.ViewConfiguration.class);
            if (request.module() == null || request.module().isBlank()) {
                return new ImportConfigResponse(false, "El módulo es obligatorio", null, null, "El módulo es obligatorio");
            }
            if (request.viewId() == null || request.viewId().isBlank()) {
                return new ImportConfigResponse(false, "El viewId es obligatorio", null, null, "El viewId es obligatorio");
            }
            if (request.schemaVersion() == null || request.schemaVersion().isBlank()) {
                return new ImportConfigResponse(false, "El schemaVersion es obligatorio", null, null, "El schemaVersion es obligatorio");
            }
            return new ImportConfigResponse(true, "Configuración válida", request.viewId(), request.module(), null);
        } catch (Exception e) {
            return new ImportConfigResponse(false, "Error al parsear JSON: " + e.getMessage(), null, null, e.getMessage());
        }
    }

    public UiConfigurationResponse importConfig(ImportConfigRequest request) {
        var validation = validateImport(request);
        if (!validation.valid) {
            throw new ValidationException(java.util.List.of(new com.lbriones.sui.core.domain.validation.ValidationError(
                    "import", validation.errorMessage)));
        }
        // Simulación de importación - en producción persistiría la configuración
        return new UiConfigurationResponse(
                java.util.UUID.randomUUID(),
                request.viewId(),
                request.module(),
                request.schemaVersion(),
                request.configurationVersion() != null ? request.configurationVersion() : 1,
                "PUBLISHED",
                "ADMIN",
                java.time.Instant.now(),
                java.time.Instant.now(),
                com.lbriones.sui.core.domain.configuration.ViewConfiguration.builder()
                    .viewId(request.viewId())
                    .module(request.module())
                    .schemaVersion(request.schemaVersion())
                    .configurationVersion(request.configurationVersion() != null ? request.configurationVersion() : 1)
                    .layout(com.lbriones.sui.core.domain.configuration.ViewConfiguration.ViewConfigurationBuilder.newBuilder()
                        .id(request.viewId())
                        .type("PAGE")
                        .properties(java.util.Collections.emptyMap())
                        .children(java.util.Collections.emptyList())
                        .build())
                    .build()
                    .build()
        );
    }
}
