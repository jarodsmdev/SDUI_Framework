package com.lbriones.sui.adapters.in.web.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record CreateOrderRequest(
        @NotBlank String orderNumber,
        @NotNull LocalDateTime orderDate,
        @NotBlank String status,
        @NotNull @Positive BigDecimal total,
        @NotNull Long userId,
        @NotEmpty List<@NotNull Long> productIds
) {}
