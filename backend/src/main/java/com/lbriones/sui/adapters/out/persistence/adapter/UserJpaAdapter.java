package com.lbriones.sui.adapters.out.persistence.adapter;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Component;

import com.lbriones.sui.adapters.out.persistence.entity.UserEntity;
import com.lbriones.sui.adapters.out.persistence.repository.SpringDataUserRepository;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.users.domain.User;
import com.lbriones.sui.modules.users.domain.UserRepositoryPort;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class UserJpaAdapter implements UserRepositoryPort {
    private final SpringDataUserRepository repository;

    @Override
    public User save(User user) {
        return toDomain(repository.save(toEntity(user)));
    }

    @Override
    public List<User> findAll() {
        return repository.findAll().stream().map(this::toDomain).toList();
    }

    @Override
    public PagedResult<User> findPage(int page, int size) {
        Page<UserEntity> result = repository.findAll(PageRequest.of(page, size, Sort.by("id").ascending()));
        return new PagedResult<>(result.getContent().stream().map(this::toDomain).toList(), result.getTotalElements());
    }

    @Override
    public Optional<User> findById(Long id) {
        return repository.findById(id).map(this::toDomain);
    }

    @Override
    public void deleteById(Long id) {
        repository.deleteById(id);
    }

    private User toDomain(UserEntity e) {
        User u = new User();
        u.setId(e.getId());
        u.setFirstName(e.getFirstName());
        u.setLastName(e.getLastName());
        u.setEmail(e.getEmail());
        u.setActive(e.isActive());
        u.setCreatedAt(e.getCreatedAt());
        u.setRole(e.getRole());
        u.setPassword(e.getPassword());
        return u;
    }

    private UserEntity toEntity(User u) {
        UserEntity e = new UserEntity();
        e.setId(u.getId());
        e.setFirstName(u.getFirstName());
        e.setLastName(u.getLastName());
        e.setEmail(u.getEmail());
        e.setActive(u.isActive());
        e.setCreatedAt(u.getCreatedAt());
        e.setRole(u.getRole());
        e.setPassword(u.getPassword());
        return e;
    }
}
