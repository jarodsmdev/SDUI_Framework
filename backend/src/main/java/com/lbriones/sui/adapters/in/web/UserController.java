package com.lbriones.sui.adapters.in.web;

import lombok.RequiredArgsConstructor;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.adapters.in.web.dto.CreateUserRequest;
import com.lbriones.sui.adapters.in.web.dto.PageResponse;
import com.lbriones.sui.adapters.in.web.dto.UserResponse;
import com.lbriones.sui.modules.users.domain.User;
import com.lbriones.sui.modules.users.domain.UserRepositoryPort;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {
    private final UserRepositoryPort repository;

    @GetMapping
    public Object list(@RequestParam(required = false) Integer page, @RequestParam(required = false) Integer size) {
        if (page == null && size == null) {
            return repository.findAll().stream().map(this::toResponse).toList();
        }
        int currentPage = Math.max(0, page == null ? 0 : page);
        int pageSize = size == null ? 10 : Math.min(100, Math.max(1, size));
        PagedResult<User> result = repository.findPage(currentPage, pageSize);
        int totalPages = (int) Math.ceil((double) result.totalItems() / pageSize);
        return new PageResponse<>(result.items().stream().map(this::toResponse).toList(),
                result.totalItems(), totalPages, currentPage, pageSize);
    }

    @PostMapping
    public UserResponse create(@Valid @RequestBody CreateUserRequest request) {
        User user = new User();
        apply(user, request);
        return toResponse(repository.save(user));
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody CreateUserRequest request) {
        User user = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado: " + id));
        apply(user, request);
        return toResponse(repository.save(user));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }

    private void apply(User user, CreateUserRequest request) {
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setEmail(request.email());
        user.setActive(request.active() != null ? request.active() : Boolean.TRUE);
        user.setCreatedAt(request.createdAt());
        user.setRole(request.role());
        user.setPassword(request.password());
    }

    private UserResponse toResponse(User u) {
        return new UserResponse(u.getId(), u.getFirstName(), u.getLastName(), u.getEmail(), u.isActive(), u.getCreatedAt(), u.getRole());
    }
}
