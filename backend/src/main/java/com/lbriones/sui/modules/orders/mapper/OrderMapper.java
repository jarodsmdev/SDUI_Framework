package com.lbriones.sui.modules.orders.mapper;

import com.lbriones.sui.modules.orders.dto.CreateOrderRequest;
import com.lbriones.sui.modules.orders.dto.OrderResponse;
import com.lbriones.sui.modules.orders.entity.OrderEntity;
import com.lbriones.sui.modules.orders.model.Order;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface OrderMapper {

    Order toModel(CreateOrderRequest dto);

    OrderResponse toResponse(Order model);

    Order toModel(OrderEntity entity);

    OrderEntity toEntity(Order model);

    @Mapping(target = "id", ignore = true)
    void updateEntity(@MappingTarget OrderEntity entity, Order model);
}