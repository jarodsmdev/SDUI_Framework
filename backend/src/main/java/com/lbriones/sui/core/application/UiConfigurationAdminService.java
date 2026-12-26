package com.lbriones.sui.core.application;

import com.lbriones.sui.core.domain.configuration.UiConfigurationRecord;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.core.ports.UiConfigurationPort;
import java.util.List;
import java.util.NoSuchElementException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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
}
