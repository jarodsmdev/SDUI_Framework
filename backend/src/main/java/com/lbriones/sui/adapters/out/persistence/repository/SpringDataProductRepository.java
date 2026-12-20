package com.lbriones.sui.adapters.out.persistence.repository;

import com.lbriones.sui.adapters.out.persistence.entity.ProductEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataProductRepository extends JpaRepository<ProductEntity, Long> {
}
