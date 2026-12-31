package com.lbriones.sui.modules.orders.service;

import java.util.List;

import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.orders.dao.OrderDAO;
import com.lbriones.sui.modules.orders.model.Order;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {

    private final OrderDAO orderDAO;

    public List<Order> findAll() {
        return orderDAO.findAll();
    }

    @Transactional(readOnly = true)
    public PagedResult<Order> findPage(int page, int size) {
        return orderDAO.findPage(page, size);
    }

    @Transactional(readOnly = true)
    public Order findById(Long id) {
        return orderDAO.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada: " + id));
    }

    public Order create(Order order) {
        return orderDAO.save(order);
    }

    public Order update(Long id, Order order) {
        Order existing = findById(id);
        existing.setOrderNumber(order.getOrderNumber());
        existing.setOrderDate(order.getOrderDate());
        existing.setStatus(order.getStatus());
        existing.setTotal(order.getTotal());
        existing.setUserId(order.getUserId());
        existing.setProductIds(order.getProductIds());
        return orderDAO.save(existing);
    }

    public void delete(Long id) {
        orderDAO.deleteById(id);
    }
}
