package com.lbriones.sui.modules.orders.controller;

import lombok.RequiredArgsConstructor;

import com.lbriones.sui.common.response.PageResponse;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.orders.dto.CreateOrderRequest;
import com.lbriones.sui.modules.orders.dto.OrderResponse;
import com.lbriones.sui.modules.orders.mapper.OrderMapper;
import com.lbriones.sui.modules.orders.model.Order;
import com.lbriones.sui.modules.orders.service.OrderService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final OrderMapper orderMapper;

    @GetMapping
    public Object list(@RequestParam(required = false) Integer page,
                       @RequestParam(required = false) Integer size) {
        if (page == null && size == null) {
            return orderService.findAll().stream()
                    .map(orderMapper::toResponse)
                    .toList();
        }
        int currentPage = Math.max(0, page == null ? 0 : page);
        int pageSize = size == null ? 10 : Math.min(100, Math.max(1, size));
        PagedResult<Order> result = orderService.findPage(currentPage, pageSize);
        int totalPages = (int) Math.ceil((double) result.totalItems() / pageSize);
        return new com.lbriones.sui.common.response.PageResponse<>(
                result.items().stream().map(orderMapper::toResponse).toList(),
                result.totalItems(), totalPages, currentPage, pageSize);
    }

    @PostMapping
    public OrderResponse create(@Valid @RequestBody CreateOrderRequest request) {
        Order model = orderMapper.toModel(request);
        Order created = orderService.create(model);
        return orderMapper.toResponse(created);
    }

    @PutMapping("/{id}")
    public OrderResponse update(@PathVariable Long id,
                                @Valid @RequestBody CreateOrderRequest request) {
        Order model = orderMapper.toModel(request);
        Order updated = orderService.update(id, model);
        return orderMapper.toResponse(updated);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        orderService.delete(id);
    }
}
