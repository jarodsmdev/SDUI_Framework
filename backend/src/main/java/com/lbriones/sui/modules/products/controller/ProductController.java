package com.lbriones.sui.modules.products.controller;

import lombok.RequiredArgsConstructor;

import com.lbriones.sui.common.response.PageResponse;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.products.dto.CreateProductRequest;
import com.lbriones.sui.modules.products.dto.ProductResponse;
import com.lbriones.sui.modules.products.mapper.ProductMapper;
import com.lbriones.sui.modules.products.model.Product;
import com.lbriones.sui.modules.products.service.ProductService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final ProductMapper productMapper;

    @GetMapping
    public Object list(@RequestParam(required = false) Integer page,
                       @RequestParam(required = false) Integer size) {
        if (page == null && size == null) {
            return productService.findAll().stream()
                    .map(productMapper::toResponse)
                    .toList();
        }
        int currentPage = Math.max(0, page == null ? 0 : page);
        int pageSize = size == null ? 10 : Math.min(100, Math.max(1, size));
        PagedResult<Product> result = productService.findPage(currentPage, pageSize);
        int totalPages = (int) Math.ceil((double) result.totalItems() / pageSize);
        return new com.lbriones.sui.common.response.PageResponse<>(
                result.items().stream().map(productMapper::toResponse).toList(),
                result.totalItems(), totalPages, currentPage, pageSize);
    }

    @PostMapping
    public ProductResponse create(@Valid @RequestBody CreateProductRequest request) {
        Product model = productMapper.toModel(request);
        Product created = productService.create(model);
        return productMapper.toResponse(created);
    }

    @PutMapping("/{id}")
    public ProductResponse update(@PathVariable Long id,
                                  @Valid @RequestBody CreateProductRequest request) {
        Product model = productMapper.toModel(request);
        Product updated = productService.update(id, model);
        return productMapper.toResponse(updated);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        productService.delete(id);
    }
}
