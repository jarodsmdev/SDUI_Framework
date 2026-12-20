package com.lbriones.sui.core.ports;

import java.util.Map;

public interface SduiComponent {
    String getType();
    void validateProps(Map<String, Object> properties, String nodeId, java.util.List<String> errors);
}
