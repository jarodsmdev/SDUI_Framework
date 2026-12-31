package com.lbriones.sui.common.response;

import java.util.List;

public record PageResponse<T>(List<T> items, long totalItems, int totalPages, int page, int pageSize) {
}
