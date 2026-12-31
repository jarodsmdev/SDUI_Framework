package com.lbriones.sui.modules.users.controller;

import com.lbriones.sui.common.response.PageResponse;
import com.lbriones.sui.core.domain.model.PagedResult;
import com.lbriones.sui.modules.users.dto.CreateUserRequest;
import com.lbriones.sui.modules.users.dto.UserResponse;
import com.lbriones.sui.modules.users.mapper.UserMapper;
import com.lbriones.sui.modules.users.model.User;
import com.lbriones.sui.modules.users.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserMapper userMapper;

    @GetMapping
    public Object list(@RequestParam(required = false) Integer page,
                       @RequestParam(required = false) Integer size) {
        if (page == null && size == null) {
            return userService.findAll().stream()
                    .map(userMapper::toResponse)
                    .toList();
        }
        int currentPage = Math.max(0, page == null ? 0 : page);
        int pageSize = size == null ? 10 : Math.min(100, Math.max(1, size));
        PagedResult<User> result = userService.findPage(currentPage, pageSize);
        int totalPages = (int) Math.ceil((double) result.totalItems() / pageSize);
        return new PageResponse<>(
                result.items().stream().map(userMapper::toResponse).toList(),
                result.totalItems(), totalPages, currentPage, pageSize);
    }

    @PostMapping
    public ResponseEntity<UserResponse> create(@Valid @RequestBody CreateUserRequest request) {
        User model = userMapper.toModel(request);
        User created = userService.create(model);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userMapper.toResponse(created));
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id,
                               @Valid @RequestBody CreateUserRequest request) {
        User model = userMapper.toModel(request);
        User updated = userService.update(id, model);
        return userMapper.toResponse(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        userService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
