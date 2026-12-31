package com.lbriones.sui.modules.products.service;

import java.util.List;

import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.products.dao.ProductDAO;
import com.lbriones.sui.modules.products.model.Product;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductDAO productDAO;

    public List<Product> findAll() {
        return productDAO.findAll();
    }

    @Transactional(readOnly = true)
    public PagedResult<Product> findPage(int page, int size) {
        return productDAO.findPage(page, size);
    }

    @Transactional(readOnly = true)
    public Product findById(Long id) {
        return productDAO.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + id));
    }

    public Product create(Product product) {
        return productDAO.save(product);
    }

    public Product update(Long id, Product product) {
        Product existing = findById(id);
        existing.setName(product.getName());
        existing.setDescription(product.getDescription());
        existing.setPrice(product.getPrice());
        existing.setStock(product.getStock());
        return productDAO.save(existing);
    }

    public void delete(Long id) {
        productDAO.deleteById(id);
    }
}
