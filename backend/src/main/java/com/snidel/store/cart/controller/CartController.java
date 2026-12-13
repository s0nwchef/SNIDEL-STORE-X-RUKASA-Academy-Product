package com.snidel.store.cart.controller;

import com.snidel.store.cart.dto.request.AddCartItemRequest;
import com.snidel.store.cart.dto.request.UpdateCartItemRequest;
import com.snidel.store.cart.dto.response.CartResponse;
import com.snidel.store.cart.service.CartService;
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

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public CartResponse getMyCart(@AuthenticationPrincipal Jwt jwt) {
        return cartService.getMyCart(jwt.getSubject());
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearMyCart(@AuthenticationPrincipal Jwt jwt) {
        cartService.clearMyCart(jwt.getSubject());
    }

    @PostMapping("/items")
    public CartResponse addCartItem(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AddCartItemRequest request
    ) {
        return cartService.addCartItem(jwt.getSubject(), request);
    }

    @PatchMapping("/items/{itemId}")
    public CartResponse updateCartItem(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest request
    ) {
        return cartService.updateCartItem(jwt.getSubject(), itemId, request);
    }

    @DeleteMapping("/items/{itemId}")
    public CartResponse removeCartItem(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long itemId
    ) {
        return cartService.removeCartItem(jwt.getSubject(), itemId);
    }
}
