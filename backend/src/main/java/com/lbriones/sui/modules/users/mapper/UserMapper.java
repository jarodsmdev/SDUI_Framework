package com.lbriones.sui.modules.users.mapper;

import com.lbriones.sui.modules.users.dto.CreateUserRequest;
import com.lbriones.sui.modules.users.dto.UserResponse;
import com.lbriones.sui.modules.users.entity.UserEntity;
import com.lbriones.sui.modules.users.model.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface UserMapper {

    User toModel(CreateUserRequest dto);

    UserResponse toResponse(User model);

    User toModel(UserEntity entity);

    UserEntity toEntity(User model);

    @Mapping(target = "id", ignore = true)
    void updateEntity(@MappingTarget UserEntity entity, User model);
}
