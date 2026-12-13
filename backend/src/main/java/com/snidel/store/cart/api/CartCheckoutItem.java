package com.snidel.store.cart.api;

public record CartCheckoutItem(
        Long cartItemId,
        Long variantId,
        int quantity
) {
}
