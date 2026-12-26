package com.lbriones.sui.modules.orders.domain;

import com.lbriones.sui.core.domain.model.PagedResult;
import java.util.List;
import java.util.Optional;

public interface OrderRepositoryPort {
    Order save(Order order);
    List<Order> findAll();
    PagedResult<Order> findPage(int page, int size);
    Optional<Order> findById(Long id);
    void deleteById(Long id);
}
