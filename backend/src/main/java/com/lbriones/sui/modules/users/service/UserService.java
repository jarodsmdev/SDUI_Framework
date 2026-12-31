package com.lbriones.sui.modules.users.service;

import com.lbriones.sui.common.exception.ResourceNotFoundException;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.users.dao.UserDAO;
import com.lbriones.sui.modules.users.model.User;
import com.lbriones.sui.modules.users.validator.UserValidator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserDAO userDAO;
    private final UserValidator userValidator;

    public List<User> findAll() {
        return userDAO.findAll();
    }

    @Transactional(readOnly = true)
    public PagedResult<User> findPage(int page, int size) {
        return userDAO.findPage(page, size);
    }

    @Transactional(readOnly = true)
    public User findById(Long id) {
        return userDAO.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", id));
    }

    public User create(User user) {
        userValidator.validateForCreation(user);
        return userDAO.save(user);
    }

    public User update(Long id, User user) {
        User existing = findById(id);
        userValidator.validateForUpdate(user, id);
        existing.setFirstName(user.getFirstName());
        existing.setLastName(user.getLastName());
        existing.setEmail(user.getEmail());
        existing.setActive(user.isActive());
        existing.setCreatedAt(user.getCreatedAt());
        existing.setRole(user.getRole());
        existing.setPassword(user.getPassword());
        return userDAO.save(existing);
    }

    public void delete(Long id) {
        findById(id);
        userDAO.deleteById(id);
    }
}
