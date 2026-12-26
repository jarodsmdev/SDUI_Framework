package com.lbriones.sui.adapters.out.persistence.adapter;


import lombok.RequiredArgsConstructor;
import tools.jackson.databind.ObjectMapper;
import com.lbriones.sui.adapters.out.persistence.entity.UiConfigurationEntity;
import com.lbriones.sui.adapters.out.persistence.repository.SpringDataUiConfigurationRepository;
import com.lbriones.sui.core.domain.configuration.UiConfigurationRecord;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import com.lbriones.sui.core.ports.UiConfigurationPort;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UiConfigurationJpaAdapter implements UiConfigurationPort {
    private static final String SOURCE_SEED = "SEED";

    private final SpringDataUiConfigurationRepository repository;
    private final ObjectMapper objectMapper;

    @Override
    public Optional<ViewConfiguration> findPublishedByViewId(String viewId) {
        return repository.findFirstByViewIdAndStatusOrderByConfigurationVersionDesc(viewId, "PUBLISHED")
                .map(this::toDomain);
    }

    @Override
    public ViewConfiguration save(ViewConfiguration configuration, String module, String status) {
        UiConfigurationEntity entity = new UiConfigurationEntity();
        entity.setViewId(configuration.viewId());
        entity.setModule(module);
        entity.setSchemaVersion(configuration.schemaVersion());
        entity.setConfigurationVersion(Objects.requireNonNullElse(configuration.configurationVersion(), 1));
        entity.setConfiguration(write(configuration));
        entity.setStatus(status);
        entity.setSource(SOURCE_SEED);
        entity.setCreatedAt(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());
        return toDomain(repository.save(entity));
    }

    @Override
    public List<UiConfigurationRecord> findAll() {
        return repository.findAll(Sort.by("viewId").ascending().and(Sort.by("configurationVersion").ascending()))
                .stream().map(this::toRecord).toList();
    }

    @Override
    public PagedResult<UiConfigurationRecord> findPage(int page, int size) {
        Page<UiConfigurationEntity> result = repository.findAll(PageRequest.of(page, size,
                Sort.by("viewId").ascending().and(Sort.by("configurationVersion").ascending())));
        return new PagedResult<>(result.getContent().stream().map(this::toRecord).toList(), result.getTotalElements());
    }

    @Override
    public Optional<UiConfigurationRecord> findById(Long id) {
        return repository.findById(id).map(this::toRecord);
    }

    @Override
    public Optional<UiConfigurationRecord> findLatestByViewId(String viewId) {
        return repository.findFirstByViewIdOrderByConfigurationVersionDesc(viewId).map(this::toRecord);
    }

    @Override
    public UiConfigurationRecord insert(ViewConfiguration configuration, String module, String source) {
        UiConfigurationEntity entity = new UiConfigurationEntity();
        entity.setViewId(configuration.viewId());
        entity.setModule(module);
        entity.setSchemaVersion(configuration.schemaVersion());
        entity.setConfigurationVersion(nextVersion(configuration.viewId()));
        entity.setConfiguration(write(configuration));
        entity.setStatus("PUBLISHED");
        entity.setSource(source);
        entity.setCreatedAt(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());
        return toRecord(repository.save(entity));
    }

    @Override
    public UiConfigurationRecord update(Long id, ViewConfiguration configuration, String module, String source) {
        UiConfigurationEntity entity = repository.findById(id)
                .orElseThrow(() -> new java.util.NoSuchElementException("No existe la configuracion: " + id));
        entity.setViewId(configuration.viewId());
        entity.setModule(module);
        entity.setSchemaVersion(configuration.schemaVersion());
        entity.setConfiguration(write(configuration));
        entity.setSource(source);
        entity.setUpdatedAt(LocalDateTime.now());
        return toRecord(repository.save(entity));
    }

    @Override
    public void deleteById(Long id) {
        repository.deleteById(id);
    }

    private int nextVersion(String viewId) {
        return repository.findFirstByViewIdOrderByConfigurationVersionDesc(viewId)
                .map(e -> Objects.requireNonNullElse(e.getConfigurationVersion(), 0) + 1)
                .orElse(1);
    }

    private UiConfigurationRecord toRecord(UiConfigurationEntity entity) {
        return new UiConfigurationRecord(
                entity.getId(),
                entity.getViewId(),
                entity.getModule(),
                entity.getSchemaVersion(),
                entity.getConfigurationVersion(),
                entity.getConfiguration(),
                entity.getStatus(),
                Objects.requireNonNullElse(entity.getSource(), SOURCE_SEED),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    private ViewConfiguration toDomain(UiConfigurationEntity entity) {
        try {
            return objectMapper.readValue(entity.getConfiguration(), ViewConfiguration.class);
        } catch (Exception e) {
            throw new IllegalStateException("No se pudo leer la configuracion UI guardada: " + entity.getViewId(), e);
        }
    }

    private String write(ViewConfiguration configuration) {
        try {
            return objectMapper.writeValueAsString(configuration);
        } catch (Exception e) {
            throw new IllegalStateException("No se pudo serializar la configuracion UI", e);
        }
    }
}
