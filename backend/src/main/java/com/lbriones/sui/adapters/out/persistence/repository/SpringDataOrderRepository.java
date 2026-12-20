package com.lbriones.sui.adapters.out.persistence.repository;

import com.lbriones.sui.adapters.out.persistence.entity.OrderEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataOrderRepository extends JpaRepository<OrderEntity, Long> {
}
