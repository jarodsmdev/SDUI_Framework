package com.lbriones.sui.modules.users.dao;

import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.users.entity.UserEntity;
import com.lbriones.sui.modules.users.mapper.UserMapper;
import com.lbriones.sui.modules.users.model.User;
import com.lbriones.sui.modules.users.repository.UserJpaRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class UserDAO {

    private final UserJpaRepository repository;
    private final UserMapper mapper;

    public User save(User user) {
        UserEntity entity = mapper.toEntity(user);
        UserEntity saved = repository.save(entity);
        return mapper.toModel(saved);
    }

    public List<User> findAll() {
        return repository.findAll().stream()
                .map(mapper::toModel)
                .toList();
    }

    public PagedResult<User> findPage(int page, int size) {
        Page<UserEntity> result = repository.findAll(
                PageRequest.of(page, size, Sort.by("id").ascending()));
        return new PagedResult<>(
                result.getContent().stream().map(mapper::toModel).toList(),
                result.getTotalElements());
    }

    public Optional<User> findById(Long id) {
        return repository.findById(id).map(mapper::toModel);
    }

    public void deleteById(Long id) {
        repository.deleteById(id);
    }

    public boolean existsByEmail(String email) {
        return repository.existsByEmail(email);
    }

    public boolean existsById(Long id) {
        return repository.existsById(id);
    }
}
