package com.snidel.store.identity.controller;

import com.snidel.store.identity.api.IdentityApi;
import com.snidel.store.identity.dto.request.StaffLoginRequest;
import com.snidel.store.identity.dto.response.StaffLoginResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/staff/auth")
@RequiredArgsConstructor
public class StaffAuthController {

    private final IdentityApi identityApi;

    @PostMapping("/login")
    public StaffLoginResponse login(@Valid @RequestBody StaffLoginRequest request) {
        return identityApi.staffLogin(request.email(), request.password());
    }
}
