package com.lbriones.sui.core.domain.model;

import java.util.List;

public record PagedResult<T>(List<T> items, long totalItems) {
}
