package com.lbriones.sui.core.domain.validation;

import java.util.List;

public class ValidationException extends RuntimeException {
    private final List<String> errors;

    public ValidationException(List<String> errors) {
        super("La configuracion UI no es valida");
        this.errors = errors;
    }

    public List<String> getErrors() {
        return errors;
    }
}
