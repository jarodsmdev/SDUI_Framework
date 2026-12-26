package com.lbriones.sui.adapters.in.web;

import lombok.RequiredArgsConstructor;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.adapters.in.web.dto.CreateProductRequest;
import com.lbriones.sui.adapters.in.web.dto.PageResponse;
import com.lbriones.sui.adapters.in.web.dto.ProductResponse;
import com.lbriones.sui.modules.products.domain.Product;
import com.lbriones.sui.modules.products.domain.ProductRepositoryPort;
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
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {
    private final ProductRepositoryPort repository;

    @GetMapping
    public Object list(@RequestParam(required = false) Integer page, @RequestParam(required = false) Integer size) {
        if (page == null && size == null) {
            return repository.findAll().stream().map(this::toResponse).toList();
        }
        int currentPage = Math.max(0, page == null ? 0 : page);
        int pageSize = size == null ? 10 : Math.min(100, Math.max(1, size));
        PagedResult<Product> result = repository.findPage(currentPage, pageSize);
        int totalPages = (int) Math.ceil((double) result.totalItems() / pageSize);
        return new PageResponse<>(result.items().stream().map(this::toResponse).toList(),
                result.totalItems(), totalPages, currentPage, pageSize);
    }

    @PostMapping
    public ProductResponse create(@Valid @RequestBody CreateProductRequest request) {
        Product product = new Product();
        apply(product, request);
        return toResponse(repository.save(product));
    }

    @PutMapping("/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody CreateProductRequest request) {
        Product product = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + id));
        apply(product, request);
        return toResponse(repository.save(product));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }

    private void apply(Product product, CreateProductRequest request) {
        product.setName(request.name());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setStock(request.stock());
    }

    private ProductResponse toResponse(Product p) {
        return new ProductResponse(p.getId(), p.getName(), p.getDescription(), p.getPrice(), p.getStock());
    }
}
