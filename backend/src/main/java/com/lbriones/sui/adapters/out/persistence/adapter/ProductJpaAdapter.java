package com.lbriones.sui.adapters.out.persistence.adapter;

import lombok.RequiredArgsConstructor;
import com.lbriones.sui.adapters.out.persistence.entity.ProductEntity;
import com.lbriones.sui.adapters.out.persistence.repository.SpringDataProductRepository;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.products.domain.Product;
import com.lbriones.sui.modules.products.domain.ProductRepositoryPort;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ProductJpaAdapter implements ProductRepositoryPort {
    private final SpringDataProductRepository repository;

    @Override
    public Product save(Product product) {
        return toDomain(repository.save(toEntity(product)));
    }

    @Override
    public List<Product> findAll() {
        return repository.findAll().stream().map(this::toDomain).toList();
    }

    @Override
    public PagedResult<Product> findPage(int page, int size) {
        Page<ProductEntity> result = repository.findAll(PageRequest.of(page, size, Sort.by("id").ascending()));
        return new PagedResult<>(result.getContent().stream().map(this::toDomain).toList(), result.getTotalElements());
    }

    @Override
    public Optional<Product> findById(Long id) {
        return repository.findById(id).map(this::toDomain);
    }

    @Override
    public void deleteById(Long id) {
        repository.deleteById(id);
    }

    private Product toDomain(ProductEntity entity) {
        Product product = new Product();
        product.setId(entity.getId());
        product.setName(entity.getName());
        product.setDescription(entity.getDescription());
        product.setPrice(entity.getPrice());
        product.setStock(entity.getStock());
        return product;
    }

    private ProductEntity toEntity(Product product) {
        ProductEntity entity = new ProductEntity();
        entity.setId(product.getId());
        entity.setName(product.getName());
        entity.setDescription(product.getDescription());
        entity.setPrice(product.getPrice());
        entity.setStock(product.getStock());
        return entity;
    }
}
