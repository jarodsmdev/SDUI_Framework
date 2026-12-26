package com.lbriones.sui.core.ports;

import com.lbriones.sui.core.domain.configuration.UiNode;
import java.util.List;
import java.util.Map;

public interface SduiComponent {
    String getType();
    void validateProps(Map<String, Object> properties, String nodeId, List<String> errors);

    default void validateChildren(List<UiNode> children, String nodeId, List<String> errors) {}
}
