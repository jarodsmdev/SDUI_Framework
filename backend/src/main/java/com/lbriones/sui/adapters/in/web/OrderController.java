package com.lbriones.sui.adapters.in.web;

import lombok.RequiredArgsConstructor;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.adapters.in.web.dto.CreateOrderRequest;
import com.lbriones.sui.adapters.in.web.dto.OrderResponse;
import com.lbriones.sui.adapters.in.web.dto.PageResponse;
import com.lbriones.sui.modules.orders.domain.Order;
import com.lbriones.sui.modules.orders.domain.OrderRepositoryPort;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {
    private final OrderRepositoryPort repository;

    @GetMapping
    public Object list(@RequestParam(required = false) Integer page, @RequestParam(required = false) Integer size) {
        if (page == null && size == null) {
            return repository.findAll().stream().map(this::toResponse).toList();
        }
        int currentPage = Math.max(0, page == null ? 0 : page);
        int pageSize = size == null ? 10 : Math.min(100, Math.max(1, size));
        PagedResult<Order> result = repository.findPage(currentPage, pageSize);
        int totalPages = (int) Math.ceil((double) result.totalItems() / pageSize);
        return new PageResponse<>(result.items().stream().map(this::toResponse).toList(),
                result.totalItems(), totalPages, currentPage, pageSize);
    }

    @PostMapping
    public OrderResponse create(@Valid @RequestBody CreateOrderRequest request) {
        Order order = new Order();
        apply(order, request);
        return toResponse(repository.save(order));
    }

    @PutMapping("/{id}")
    public OrderResponse update(@PathVariable Long id, @Valid @RequestBody CreateOrderRequest request) {
        Order order = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("Orden no encontrada: " + id));
        apply(order, request);
        return toResponse(repository.save(order));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }

    private void apply(Order order, CreateOrderRequest request) {
        order.setOrderNumber(request.orderNumber());
        order.setOrderDate(request.orderDate());
        order.setStatus(request.status());
        order.setTotal(request.total());
        order.setUserId(request.userId());
        order.setProductIds(request.productIds());
    }

    private OrderResponse toResponse(Order o) {
        return new OrderResponse(o.getId(), o.getOrderNumber(), o.getOrderDate(), o.getStatus(), o.getTotal(), o.getUserId(), o.getProductIds());
    }
}
