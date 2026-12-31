package com.lbriones.sui.core.configuration.controller;

import lombok.RequiredArgsConstructor;
import com.lbriones.sui.core.configuration.service.UiConfigurationService;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ui/views")
@RequiredArgsConstructor
public class UiViewController {
    private final UiConfigurationService service;

    @GetMapping("/{viewId}")
    public ViewConfiguration getView(@PathVariable String viewId) {
        return service.getPublishedView(viewId);
    }
}
