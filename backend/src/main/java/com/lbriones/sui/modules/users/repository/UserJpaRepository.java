package com.lbriones.sui.modules.users.repository;

import com.lbriones.sui.modules.users.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserJpaRepository extends JpaRepository<UserEntity, Long> {
    boolean existsByEmail(String email);
}
