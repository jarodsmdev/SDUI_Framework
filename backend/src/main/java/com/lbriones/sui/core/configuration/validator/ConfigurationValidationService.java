package com.lbriones.sui.core.configuration.validator;

import com.lbriones.sui.core.component.ComponentRegistry;
import com.lbriones.sui.core.domain.configuration.UiNode;
import com.lbriones.sui.core.domain.configuration.ViewConfiguration;
import com.lbriones.sui.core.domain.validation.ValidationException;
import com.lbriones.sui.core.domain.validation.ValidationResult;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;

@Service
@lombok.RequiredArgsConstructor
public class ConfigurationValidationService {
    private static final int MAX_DEPTH = 20;
    private static final int MAX_NODES = 300;
    private final ComponentRegistry componentRegistry;

    public void validate(ViewConfiguration config) {
        ValidationResult result = new ValidationResult();
        if (config == null) {
            result.addError("La configuracion es obligatoria");
            throw new ValidationException(result.getErrors());
        }
        if (isBlank(config.viewId())) result.addError("viewId es obligatorio");
        if (isBlank(config.schemaVersion())) result.addError("schemaVersion es obligatorio");
        if (config.layout() == null) {
            result.addError("layout es obligatorio");
            throw new ValidationException(result.getErrors());
        }

        Set<String> ids = new HashSet<>();
        Deque<NodeDepth> stack = new ArrayDeque<>();
        stack.push(new NodeDepth(config.layout(), 1, "layout"));
        int count = 0;
        while (!stack.isEmpty()) {
            NodeDepth current = stack.pop();
            UiNode node = current.node();
            count++;
            if (count > MAX_NODES) {
                result.addError("La configuracion excede el maximo de nodos permitido");
                break;
            }
            if (current.depth() > MAX_DEPTH) {
                result.addError("La configuracion excede la profundidad maxima permitida");
                continue;
            }
            String path = current.path();
            if (node == null) {
                result.addError(path + ": nodo nulo");
                continue;
            }
            if (isBlank(node.id())) {
                result.addError(path + ": id es obligatorio");
            } else if (!ids.add(node.id())) {
                result.addError(path + ": id duplicado '" + node.id() + "'");
            }
            if (isBlank(node.type())) {
                result.addError(path + ": type es obligatorio");
            } else {
                componentRegistry.get(node.type()).ifPresentOrElse(
                        component -> {
                            List<String> componentErrors = new ArrayList<>();
                            component.validateProps(node.properties(), node.id(), componentErrors);
                            component.validateChildren(node.children(), node.id(), componentErrors);
                            for (String error : componentErrors) {
                                result.addError(error);
                            }
                        },
                        () -> result.addError(path + ": tipo de componente no registrado '" + node.type() + "'")
                );
            }
            if (node.children() != null) {
                for (int i = 0; i < node.children().size(); i++) {
                    stack.push(new NodeDepth(node.children().get(i), current.depth() + 1, path + ".children[" + i + "]"));
                }
            }
        }

        if (!result.isValid()) {
            throw new ValidationException(result.getErrors());
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private record NodeDepth(UiNode node, int depth, String path) {}
}
