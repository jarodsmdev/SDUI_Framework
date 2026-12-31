package com.lbriones.sui.modules.orders.dto;

import java.time.LocalDateTime;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public record CreateOrderRequest(
        String orderNumber,
        LocalDateTime orderDate,
        String status,
        BigDecimal total,
        Long userId,
        List<Long> productIds
) {}
