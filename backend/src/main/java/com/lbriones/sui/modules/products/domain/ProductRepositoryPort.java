package com.lbriones.sui.modules.products.domain;

import com.lbriones.sui.core.domain.model.PagedResult;
import java.util.List;
import java.util.Optional;

public interface ProductRepositoryPort {
    Product save(Product product);
    List<Product> findAll();
    PagedResult<Product> findPage(int page, int size);
    Optional<Product> findById(Long id);
    void deleteById(Long id);
}
