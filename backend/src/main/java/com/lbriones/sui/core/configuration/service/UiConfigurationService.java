package com.lbriones.sui.core.configuration.service;

import com.lbriones.sui.core.configuration.validator.ConfigurationValidationService;
import com.lbriones.sui.core.domain.configuration.UiConfigurationRecord;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import com.lbriones.sui.core.ports.UiConfigurationPort;
import java.util.NoSuchElementException;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UiConfigurationService {
    private final UiConfigurationPort port;
    private final ConfigurationValidationService validationService;

    public ViewConfiguration getPublishedView(String viewId) {
        return port.findPublishedByViewId(viewId)
                .orElseThrow(() -> new NoSuchElementException("No existe la vista publicada: " + viewId));
    }

    public ViewConfiguration publish(ViewConfiguration config, String module) {
        validationService.validate(config);
        return port.save(config, module, "PUBLISHED");
    }

    public Optional<UiConfigurationRecord> findLatestRecord(String viewId) {
        return port.findLatestByViewId(viewId);
    }
}
