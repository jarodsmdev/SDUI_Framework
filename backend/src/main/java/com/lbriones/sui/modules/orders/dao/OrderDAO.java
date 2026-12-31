package com.lbriones.sui.modules.orders.dao;

import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.orders.entity.OrderEntity;
import com.lbriones.sui.modules.orders.mapper.OrderMapper;
import com.lbriones.sui.modules.orders.model.Order;
import com.lbriones.sui.modules.orders.repository.OrderJpaRepository;
import com.lbriones.sui.modules.products.dao.ProductDAO;
import com.lbriones.sui.modules.products.entity.ProductEntity;
import com.lbriones.sui.modules.products.repository.ProductJpaRepository;
import com.lbriones.sui.modules.users.dao.UserDAO;
import com.lbriones.sui.modules.users.entity.UserEntity;
import com.lbriones.sui.modules.users.repository.UserJpaRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class OrderDAO {

    private final OrderJpaRepository repository;
    private final UserJpaRepository userRepository;
    private final ProductJpaRepository productRepository;
    private final UserDAO userDAO;
    private final ProductDAO productDAO;
    private final OrderMapper mapper;

    public Order save(Order order) {
        OrderEntity entity = mapper.toEntity(order);
        entity.setUser(resolveUser(order.getUserId()));
        entity.setProducts(resolveProducts(order.getProductIds()));
        OrderEntity saved = repository.save(entity);
        return toModel(saved);
    }

    public List<Order> findAll() {
        return repository.findAll().stream()
                .map(this::toModel)
                .toList();
    }

    public PagedResult<Order> findPage(int page, int size) {
        Page<OrderEntity> result = repository.findAll(
                PageRequest.of(page, size, Sort.by("id").ascending()));
        return new PagedResult<>(
                result.getContent().stream().map(this::toModel).toList(),
                result.getTotalElements());
    }

    public Optional<Order> findById(Long id) {
        return repository.findById(id).map(this::toModel);
    }

    public void deleteById(Long id) {
        repository.deleteById(id);
    }

    public boolean existsByUserId(Long userId) {
        return userDAO.existsById(userId);
    }

    public boolean existsByProductId(Long productId) {
        return productDAO.findById(productId).isPresent();
    }

    private Order toModel(OrderEntity entity) {
        Order order = mapper.toModel(entity);
        if (entity.getUser() != null) {
            order.setUserId(entity.getUser().getId());
        }
        if (entity.getProducts() != null) {
            order.setProductIds(entity.getProducts().stream().map(ProductEntity::getId).toList());
        }
        return order;
    }

    private UserEntity resolveUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado: " + userId));
    }

    private List<ProductEntity> resolveProducts(List<Long> productIds) {
        List<Long> ids = productIds == null ? List.of() : productIds;
        return ids.stream()
                .map(id -> productRepository.findById(id)
                        .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + id)))
                .toList();
    }
}