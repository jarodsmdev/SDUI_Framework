package com.lbriones.sui.adapters.in.web.dto;

import com.lbriones.sui.modules.users.domain.UserRole;
import java.time.LocalDate;

public record UserResponse(Long id, String firstName, String lastName, String email, boolean active, LocalDate createdAt, UserRole role) {}
