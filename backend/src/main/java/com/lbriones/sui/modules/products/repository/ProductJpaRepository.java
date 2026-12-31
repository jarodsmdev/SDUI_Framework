package com.lbriones.sui.modules.products.repository;

import com.lbriones.sui.modules.products.entity.ProductEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductJpaRepository extends JpaRepository<ProductEntity, Long> {
}
