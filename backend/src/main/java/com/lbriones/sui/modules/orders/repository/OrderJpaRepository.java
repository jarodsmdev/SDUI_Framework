package com.lbriones.sui.modules.orders.repository;

import com.lbriones.sui.modules.orders.entity.OrderEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderJpaRepository extends JpaRepository<OrderEntity, Long> {
}
