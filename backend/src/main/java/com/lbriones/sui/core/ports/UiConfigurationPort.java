package com.lbriones.sui.core.ports;

import com.lbriones.sui.core.domain.configuration.UiConfigurationRecord;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import java.util.List;
import java.util.Optional;

public interface UiConfigurationPort {
    Optional<ViewConfiguration> findPublishedByViewId(String viewId);
    ViewConfiguration save(ViewConfiguration configuration, String module, String status);
    List<UiConfigurationRecord> findAll();
    PagedResult<UiConfigurationRecord> findPage(int page, int size);
    Optional<UiConfigurationRecord> findById(Long id);
    Optional<UiConfigurationRecord> findLatestByViewId(String viewId);
    UiConfigurationRecord insert(ViewConfiguration configuration, String module, String source);
    UiConfigurationRecord update(Long id, ViewConfiguration configuration, String module, String source);
    void deleteById(Long id);
}
