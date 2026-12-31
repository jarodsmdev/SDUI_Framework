package com.lbriones.sui.modules.users.dto;

import com.lbriones.sui.modules.users.model.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record CreateUserRequest(
        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotBlank @Email String email,
        Boolean active,
        @NotNull LocalDate createdAt,
        @NotNull UserRole role,
        @NotBlank String password
) {}
