package com.lbriones.sui.modules.users.domain;

import java.time.LocalDate;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class User {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private boolean active;
    private LocalDate createdAt;
    private UserRole role;
    private String password;
}
