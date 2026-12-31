package com.lbriones.sui.modules.orders.dto;

import java.util.List;

import java.math.BigDecimal;

import java.time.LocalDateTime;

public record OrderResponse(Long id, String orderNumber, LocalDateTime orderDate, String status, BigDecimal total, Long userId, List<Long> productIds) {}
