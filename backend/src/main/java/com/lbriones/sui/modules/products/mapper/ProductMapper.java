package com.lbriones.sui.modules.products.mapper;

import com.lbriones.sui.modules.products.dto.CreateProductRequest;
import com.lbriones.sui.modules.products.dto.ProductResponse;
import com.lbriones.sui.modules.products.entity.ProductEntity;
import com.lbriones.sui.modules.products.model.Product;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface ProductMapper {

    Product toModel(CreateProductRequest dto);

    ProductResponse toResponse(Product model);

    Product toModel(ProductEntity entity);

    ProductEntity toEntity(Product model);

    @Mapping(target = "id", ignore = true)
    void updateEntity(@MappingTarget ProductEntity entity, Product model);
}