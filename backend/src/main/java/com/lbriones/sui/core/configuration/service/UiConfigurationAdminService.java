package com.lbriones.sui.core.configuration.service;

import com.lbriones.sui.core.configuration.dto.ImportConfigRequest;
import com.lbriones.sui.core.configuration.dto.ImportConfigResponse;
import com.lbriones.sui.core.configuration.dto.UiConfigurationResponse;
import com.lbriones.sui.core.configuration.validator.ConfigurationValidationService;
import com.lbriones.sui.core.domain.configuration.UiConfigurationRecord;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.core.domain.validation.ValidationException;
import com.lbriones.sui.core.ports.UiConfigurationPort;
import java.util.List;
import java.util.NoSuchElementException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

@Service
@RequiredArgsConstructor
public class UiConfigurationAdminService {
    private static final String SOURCE_ADMIN = "ADMIN";

    private final UiConfigurationPort port;
    private final ConfigurationValidationService validationService;
    private final ObjectMapper objectMapper;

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
        if (request.module() == null || request.module().isBlank()) {
            return new ImportConfigResponse(false, "El modulo es obligatorio", null, null, "El modulo es obligatorio");
        }
        if (request.fileContent() == null || request.fileContent().isBlank()) {
            return new ImportConfigResponse(false, "El archivo JSON esta vacio", null, null, "El archivo JSON esta vacio");
        }
        try {
            ViewConfiguration config = objectMapper.readValue(request.fileContent(), ViewConfiguration.class);
            if (config.viewId() == null || config.viewId().isBlank()) {
                return new ImportConfigResponse(false, "El viewId es obligatorio", null, null, "El JSON no define viewId");
            }
            if (config.schemaVersion() == null || config.schemaVersion().isBlank()) {
                return new ImportConfigResponse(false, "El schemaVersion es obligatorio", null, null, "El JSON no define schemaVersion");
            }
            validationService.validate(config);
            return new ImportConfigResponse(true, "Configuracion valida", config.viewId(), request.module(), null);
        } catch (ValidationException e) {
            return new ImportConfigResponse(false, "Configuracion invalida", null, null, String.join("; ", e.getErrors()));
        } catch (Exception e) {
            return new ImportConfigResponse(false, "Error al parsear JSON: " + e.getMessage(), null, null, e.getMessage());
        }
    }

    public UiConfigurationResponse importConfig(ImportConfigRequest request) {
        ImportConfigResponse validation = validateImport(request);
        if (!validation.valid()) {
            throw new ValidationException(List.of(validation.errorMessage()));
        }
        try {
            ViewConfiguration configuration = objectMapper.readValue(request.fileContent(), ViewConfiguration.class);
            UiConfigurationRecord record = port.insert(configuration, request.module(), SOURCE_ADMIN);
            return toResponse(record);
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            throw new ValidationException(List.of("Error al importar: " + e.getMessage()));
        }
    }

    private UiConfigurationResponse toResponse(UiConfigurationRecord record) {
        return new UiConfigurationResponse(
                record.id(),
                record.viewId(),
                record.module(),
                record.schemaVersion(),
                record.configurationVersion(),
                record.status(),
                record.source(),
                record.createdAt(),
                record.updatedAt(),
                record.configuration()
        );
    }
}
