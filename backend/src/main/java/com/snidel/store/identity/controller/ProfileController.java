package com.snidel.store.identity.controller;

import com.snidel.store.identity.dto.request.UpdateProfileRequest;
import com.snidel.store.identity.dto.request.UpsertAddressRequest;
import com.snidel.store.identity.dto.response.AddressResponse;
import com.snidel.store.identity.dto.response.UserProfileResponse;
import com.snidel.store.identity.service.IdentityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/me")
@RequiredArgsConstructor
public class ProfileController {

    private final IdentityService identityService;

    @GetMapping
    public UserProfileResponse getMyProfile(@AuthenticationPrincipal Jwt jwt) {
        return identityService.getMyProfile(jwt.getSubject());
    }

    @PatchMapping
    public UserProfileResponse updateMyProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return identityService.updateMyProfile(jwt.getSubject(), request);
    }

    @GetMapping("/addresses")
    public List<AddressResponse> listMyAddresses(@AuthenticationPrincipal Jwt jwt) {
        return identityService.listMyAddresses(jwt.getSubject());
    }

    @PostMapping("/addresses")
    @ResponseStatus(HttpStatus.CREATED)
    public AddressResponse createMyAddress(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpsertAddressRequest request
    ) {
        return identityService.createMyAddress(jwt.getSubject(), request);
    }

    @PatchMapping("/addresses/{addressId}")
    public AddressResponse updateMyAddress(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long addressId,
            @Valid @RequestBody UpsertAddressRequest request
    ) {
        return identityService.updateMyAddress(jwt.getSubject(), addressId, request);
    }

    @DeleteMapping("/addresses/{addressId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMyAddress(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long addressId
    ) {
        identityService.deleteMyAddress(jwt.getSubject(), addressId);
    }
}
