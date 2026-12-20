package com.lbriones.sui.adapters.out.persistence.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "ui_configurations")
@Getter
@Setter
@NoArgsConstructor
public class UiConfigurationEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String viewId;

    @Column(nullable = false, length = 100)
    private String module;

    @Column(nullable = false, length = 20)
    private String schemaVersion;

    @Column(nullable = false)
    private Integer configurationVersion;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String configuration;

    @Column(nullable = false, length = 20)
    private String status;

    @Column(length = 20)
    private String source;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
