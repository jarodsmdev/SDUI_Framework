package com.lbriones.sui.adapters.in.web;

import com.lbriones.sui.adapters.in.web.dto.CloneUiConfigurationRequest;
import com.lbriones.sui.adapters.in.web.dto.SaveUiConfigurationRequest;
import com.lbriones.sui.adapters.in.web.dto.UiConfigurationResponse;
import com.lbriones.sui.core.application.UiConfigurationAdminService;
import com.lbriones.sui.core.domain.configuration.UiConfigurationRecord;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/v1/ui/admin/configurations")
@RequiredArgsConstructor
public class UiConfigurationAdminController {
    private final UiConfigurationAdminService service;
    private final ObjectMapper objectMapper;

    @GetMapping
    public List<UiConfigurationResponse> list() {
        return service.list().stream().map(this::toResponse).toList();
    }

    @PostMapping
    public UiConfigurationResponse create(@Valid @RequestBody SaveUiConfigurationRequest request) {
        ViewConfiguration configuration = parse(request.configuration());
        return toResponse(service.create(configuration, request.module()));
    }

    @PutMapping("/{id}")
    public UiConfigurationResponse update(@PathVariable Long id, @Valid @RequestBody SaveUiConfigurationRequest request) {
        ViewConfiguration configuration = parse(request.configuration());
        return toResponse(service.update(id, configuration, request.module()));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @PostMapping("/{id}/clone")
    public UiConfigurationResponse clone(@PathVariable Long id, @Valid @RequestBody CloneUiConfigurationRequest request) {
        UiConfigurationRecord source = service.get(id);
        ViewConfiguration original = parse(source.configuration());
        ViewConfiguration copy = new ViewConfiguration(
                request.targetViewId(),
                original.title(),
                original.schemaVersion(),
                null,
                original.layout()
        );
        return toResponse(service.clone(copy, source.module()));
    }

    private ViewConfiguration parse(String json) {
        try {
            return objectMapper.readValue(json, ViewConfiguration.class);
        } catch (Exception e) {
            throw new IllegalArgumentException("JSON de configuracion invalido: " + e.getMessage());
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
