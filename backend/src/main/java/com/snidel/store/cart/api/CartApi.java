package com.snidel.store.cart.api;

import java.util.List;

public interface CartApi {

    List<CartCheckoutItem> getCartItemsForCheckout(Long userId);

    void clearCartByUserId(Long userId);
}
