package com.lbriones.sui.adapters.out.persistence.adapter;

import lombok.RequiredArgsConstructor;
import com.lbriones.sui.adapters.out.persistence.entity.OrderEntity;
import com.lbriones.sui.adapters.out.persistence.entity.ProductEntity;
import com.lbriones.sui.adapters.out.persistence.entity.UserEntity;
import com.lbriones.sui.adapters.out.persistence.repository.SpringDataOrderRepository;
import com.lbriones.sui.adapters.out.persistence.repository.SpringDataProductRepository;
import com.lbriones.sui.adapters.out.persistence.repository.SpringDataUserRepository;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.orders.domain.Order;
import com.lbriones.sui.modules.orders.domain.OrderRepositoryPort;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class OrderJpaAdapter implements OrderRepositoryPort {
    private final SpringDataOrderRepository repository;
    private final SpringDataUserRepository userRepository;
    private final SpringDataProductRepository productRepository;

    @Override
    public Order save(Order order) {
        return toDomain(repository.save(toEntity(order)));
    }

    @Override
    public List<Order> findAll() {
        return repository.findAll().stream().map(this::toDomain).toList();
    }

    @Override
    public PagedResult<Order> findPage(int page, int size) {
        Page<OrderEntity> result = repository.findAll(PageRequest.of(page, size, Sort.by("id").ascending()));
        return new PagedResult<>(result.getContent().stream().map(this::toDomain).toList(), result.getTotalElements());
    }

    @Override
    public Optional<Order> findById(Long id) {
        return repository.findById(id).map(this::toDomain);
    }

    @Override
    public void deleteById(Long id) {
        repository.deleteById(id);
    }

    private Order toDomain(OrderEntity entity) {
        Order order = new Order();
        order.setId(entity.getId());
        order.setOrderNumber(entity.getOrderNumber());
        order.setOrderDate(entity.getOrderDate());
        order.setStatus(entity.getStatus());
        order.setTotal(entity.getTotal());
        order.setUserId(entity.getUser().getId());
        order.setProductIds(entity.getProducts().stream().map(ProductEntity::getId).toList());
        return order;
    }

    private OrderEntity toEntity(Order order) {
        OrderEntity entity = new OrderEntity();
        entity.setId(order.getId());
        entity.setOrderNumber(order.getOrderNumber());
        entity.setOrderDate(order.getOrderDate());
        entity.setStatus(order.getStatus());
        entity.setTotal(order.getTotal());
        UserEntity user = userRepository.findById(order.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado: " + order.getUserId()));
        entity.setUser(user);

        List<Long> productIds = order.getProductIds() == null ? List.of() : order.getProductIds();
        List<ProductEntity> products = productIds.stream()
                .map(id -> productRepository.findById(id)
                        .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + id)))
                .toList();
        entity.setProducts(products);
        return entity;
    }
}
