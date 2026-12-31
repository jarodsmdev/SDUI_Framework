package com.lbriones.sui.core.configuration.repository;

import com.lbriones.sui.core.configuration.entity.UiConfigurationEntity;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UiConfigurationJpaRepository extends JpaRepository<UiConfigurationEntity, Long> {
    Optional<UiConfigurationEntity> findFirstByViewIdAndStatusOrderByConfigurationVersionDesc(String viewId, String status);
    Optional<UiConfigurationEntity> findFirstByViewIdOrderByConfigurationVersionDesc(String viewId);
}
