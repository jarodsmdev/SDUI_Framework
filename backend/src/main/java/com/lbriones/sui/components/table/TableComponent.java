package com.lbriones.sui.components.table;

import com.lbriones.sui.core.ports.SduiComponent;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class TableComponent implements SduiComponent {
    @Override
    public String getType() { return "TABLE"; }
    @Override
    public void validateProps(Map<String, Object> properties, String nodeId, List<String> errors) {
        if (properties == null) { errors.add(nodeId + ": properties es obligatorio"); return; }
        Object columns = properties.get("columns");
        if (!(columns instanceof List<?> list) || list.isEmpty()) errors.add(nodeId + ": TABLE.columns es obligatorio");
    }
}
