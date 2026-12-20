package com.lbriones.sui.modules.orders.domain;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class Order {
    private Long id;
    private String orderNumber;
    private LocalDateTime orderDate;
    private String status;
    private BigDecimal total;
    private Long userId;
    private List<Long> productIds = new ArrayList<>();
}
