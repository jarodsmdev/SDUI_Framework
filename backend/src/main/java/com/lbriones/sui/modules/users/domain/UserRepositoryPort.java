package com.lbriones.sui.modules.users.domain;

import com.lbriones.sui.core.domain.model.PagedResult;
import java.util.List;
import java.util.Optional;

public interface UserRepositoryPort {
    User save(User user);
    List<User> findAll();
    PagedResult<User> findPage(int page, int size);
    Optional<User> findById(Long id);
    void deleteById(Long id);
}
