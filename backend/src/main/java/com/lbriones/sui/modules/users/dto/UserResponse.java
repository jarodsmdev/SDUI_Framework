package com.lbriones.sui.modules.users.dto;

import com.lbriones.sui.modules.users.model.UserRole;
import java.time.LocalDate;

public record UserResponse(Long id, String firstName, String lastName, String email, boolean active, LocalDate createdAt, UserRole role) {}
