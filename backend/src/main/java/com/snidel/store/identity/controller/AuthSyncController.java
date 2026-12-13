package com.snidel.store.identity.controller;

import com.snidel.store.identity.dto.request.AuthSyncRequest;
import com.snidel.store.identity.dto.response.UserProfileResponse;
import com.snidel.store.identity.service.IdentityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthSyncController {

    private final IdentityService identityService;

    @PostMapping("/sync")
    public UserProfileResponse syncUser(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody(required = false) @Valid AuthSyncRequest request
    ) {
        return identityService.syncUser(jwt, request);
    }
}
