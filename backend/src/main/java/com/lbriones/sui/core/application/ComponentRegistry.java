package com.lbriones.sui.core.application;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class ComponentRegistry {
    private final Map<String, SduiComponent> components = new LinkedHashMap<>();

    public ComponentRegistry(java.util.List<SduiComponent> registered) {
        for (SduiComponent component : registered) {
            components.put(component.getType(), component);
        }
    }

    public Optional<SduiComponent> get(String type) {
        return Optional.ofNullable(components.get(type));
    }

    public Collection<SduiComponent> all() {
        return components.values();
    }
}
