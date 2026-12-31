package com.lbriones.sui.modules.users.validator;

import com.lbriones.sui.common.exception.BusinessException;
import com.lbriones.sui.modules.users.dao.UserDAO;
import com.lbriones.sui.modules.users.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserValidator {

    private final UserDAO userDAO;

    public void validateForCreation(User user) {
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new BusinessException("El email es obligatorio");
        }
        if (userDAO.existsByEmail(user.getEmail())) {
            throw new BusinessException("El correo electrónico ya está registrado");
        }
    }

    public void validateForUpdate(User user, Long id) {
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new BusinessException("El email es obligatorio");
        }
        // El email es único, pero al actualizar no cuenta el propio registro
        userDAO.findById(id).ifPresent(existing -> {
            if (!existing.getEmail().equals(user.getEmail()) && userDAO.existsByEmail(user.getEmail())) {
                throw new BusinessException("El correo electrónico ya está registrado");
            }
        });
    }
}
