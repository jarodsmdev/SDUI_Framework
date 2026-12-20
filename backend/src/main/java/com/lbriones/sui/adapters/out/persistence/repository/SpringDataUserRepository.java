package com.lbriones.sui.adapters.out.persistence.repository;

import com.lbriones.sui.adapters.out.persistence.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataUserRepository extends JpaRepository<UserEntity, Long> {
}
