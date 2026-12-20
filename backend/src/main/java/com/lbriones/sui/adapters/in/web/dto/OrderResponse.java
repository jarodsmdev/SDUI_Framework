package com.lbriones.sui.adapters.in.web.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(Long id, String orderNumber, LocalDateTime orderDate, String status, BigDecimal total, Long userId, List<Long> productIds) {}
