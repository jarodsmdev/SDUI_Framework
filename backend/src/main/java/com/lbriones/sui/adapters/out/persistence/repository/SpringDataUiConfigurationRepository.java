package com.lbriones.sui.adapters.out.persistence.repository;

import com.lbriones.sui.adapters.out.persistence.entity.UiConfigurationEntity;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpringDataUiConfigurationRepository extends JpaRepository<UiConfigurationEntity, Long> {
    Optional<UiConfigurationEntity> findFirstByViewIdAndStatusOrderByConfigurationVersionDesc(String viewId, String status);
    Optional<UiConfigurationEntity> findFirstByViewIdOrderByConfigurationVersionDesc(String viewId);
    List<UiConfigurationEntity> findAllByOrderByUpdatedAtDesc();
}
