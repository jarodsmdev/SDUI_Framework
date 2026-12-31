package com.lbriones.sui.modules.products.dao;

import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.products.entity.ProductEntity;
import com.lbriones.sui.modules.products.mapper.ProductMapper;
import com.lbriones.sui.modules.products.model.Product;
import com.lbriones.sui.modules.products.repository.ProductJpaRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class ProductDAO {

    private final ProductJpaRepository repository;
    private final ProductMapper mapper;

    public Product save(Product product) {
        ProductEntity entity = mapper.toEntity(product);
        ProductEntity saved = repository.save(entity);
        return mapper.toModel(saved);
    }

    public List<Product> findAll() {
        return repository.findAll().stream()
                .map(mapper::toModel)
                .toList();
    }

    public PagedResult<Product> findPage(int page, int size) {
        Page<ProductEntity> result = repository.findAll(
                PageRequest.of(page, size, Sort.by("id").ascending()));
        return new PagedResult<>(
                result.getContent().stream().map(mapper::toModel).toList(),
                result.getTotalElements());
    }

    public Optional<Product> findById(Long id) {
        return repository.findById(id).map(mapper::toModel);
    }

    public void deleteById(Long id) {
        repository.deleteById(id);
    }
}
