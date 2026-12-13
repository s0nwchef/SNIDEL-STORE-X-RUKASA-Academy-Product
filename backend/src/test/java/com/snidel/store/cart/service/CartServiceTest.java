package com.snidel.store.cart.service;

import com.snidel.store.cart.api.CartCheckoutItem;
import com.snidel.store.cart.dto.request.AddCartItemRequest;
import com.snidel.store.cart.dto.request.UpdateCartItemRequest;
import com.snidel.store.cart.dto.response.CartResponse;
import com.snidel.store.cart.entity.Cart;
import com.snidel.store.cart.entity.CartItem;
import com.snidel.store.cart.repository.CartItemRepository;
import com.snidel.store.cart.repository.CartRepository;
import com.snidel.store.catalog.api.CatalogApi;
import com.snidel.store.catalog.api.VariantSnapshot;
import com.snidel.store.identity.api.AuthenticatedUser;
import com.snidel.store.identity.api.IdentityApi;
import com.snidel.store.shared.exception.BadRequestException;
import com.snidel.store.shared.exception.ConflictException;
import com.snidel.store.shared.exception.NotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartServiceTest {

    @Mock
    private CartRepository cartRepository;
    @Mock
    private CartItemRepository cartItemRepository;
    @Mock
    private IdentityApi identityApi;
    @Mock
    private CatalogApi catalogApi;

    @InjectMocks
    private CartService cartService;

    private AuthenticatedUser activeUser() {
        return new AuthenticatedUser(10L, "uid-10", "pharita@example.com", "Pharita", "CUSTOMER", false);
    }

    private Cart cart(Long cartId, Long userId) {
        Cart cart = Cart.builder().userId(userId).build();
        cart.setId(cartId);
        return cart;
    }

    private CartItem cartItem(Long id, Long cartId, Long variantId, int qty) {
        CartItem item = CartItem.builder().cartId(cartId).variantId(variantId).quantity(qty).build();
        item.setId(id);
        return item;
    }

    private VariantSnapshot snapshot(Long variantId, BigDecimal price, int stock, boolean active) {
        return new VariantSnapshot(
                variantId,
                100L + variantId,
                "Product " + variantId,
                "product-" + variantId,
                "SKU-" + variantId,
                "Ivory",
                "FREE",
                "https://snidel.com/assets/" + variantId + ".jpg",
                price,
                stock,
                active
        );
    }

    @Test
    void getMyCart_whenNoCart_returnsEmptyWithoutWriting() {
        when(identityApi.requireActiveUser("uid-10")).thenReturn(activeUser());
        when(cartRepository.findByUserId(10L)).thenReturn(Optional.empty());

        CartResponse response = cartService.getMyCart("uid-10");

        assertThat(response.items()).isEmpty();
        assertThat(response.totalQuantity()).isZero();
        assertThat(response.subtotal()).isEqualByComparingTo("0");
        verify(cartRepository, never()).saveAndFlush(any());
        verifyNoInteractions(catalogApi);
    }

    @Test
    void getMyCart_computesPricesAndSubtotalFromBatchCatalogSnapshots() {
        when(identityApi.requireActiveUser("uid-10")).thenReturn(activeUser());
        when(cartRepository.findByUserId(10L)).thenReturn(Optional.of(cart(50L, 10L)));
        when(cartItemRepository.findByCartIdOrderByIdAsc(50L)).thenReturn(List.of(
                cartItem(1L, 50L, 201L, 2),
                cartItem(2L, 50L, 202L, 1)
        ));
        when(catalogApi.findVariantSnapshots(List.of(201L, 202L))).thenReturn(Map.of(
                201L, snapshot(201L, new BigDecimal("3490000"), 12, true),
                202L, snapshot(202L, new BigDecimal("2150000"), 5, false)
        ));

        CartResponse response = cartService.getMyCart("uid-10");

        assertThat(response.items()).hasSize(2);
        assertThat(response.items().get(0).lineTotal()).isEqualByComparingTo("6980000");
        assertThat(response.items().get(0).availableStock()).isEqualTo(12);
        assertThat(response.items().get(1).lineTotal()).isEqualByComparingTo("2150000");
        assertThat(response.items().get(1).availableStock()).isZero();
        assertThat(response.totalQuantity()).isEqualTo(3);
        assertThat(response.subtotal()).isEqualByComparingTo("9130000");
        verify(catalogApi, times(1)).findVariantSnapshots(anyCollection());
    }

    @Test
    void addCartItem_createsCartAndAddsItem_whenStockSufficient() {
        when(identityApi.requireActiveUser("uid-10")).thenReturn(activeUser());
        VariantSnapshot snap = snapshot(201L, new BigDecimal("3490000"), 10, true);
        when(catalogApi.findVariantSnapshot(201L)).thenReturn(Optional.of(snap));
        when(cartRepository.findByUserId(10L)).thenReturn(Optional.empty());
        when(cartRepository.saveAndFlush(any(Cart.class))).thenAnswer(inv -> {
            Cart c = inv.getArgument(0);
            c.setId(50L);
            return c;
        });
        when(cartItemRepository.findByCartIdAndVariantId(50L, 201L)).thenReturn(Optional.empty());
        when(cartItemRepository.saveAndFlush(any(CartItem.class))).thenAnswer(inv -> {
            CartItem item = inv.getArgument(0);
            item.setId(1L);
            return item;
        });
        when(cartItemRepository.findByCartIdOrderByIdAsc(50L)).thenReturn(List.of(cartItem(1L, 50L, 201L, 2)));
        when(catalogApi.findVariantSnapshots(List.of(201L))).thenReturn(Map.of(201L, snap));

        CartResponse response = cartService.addCartItem("uid-10", new AddCartItemRequest(201L, 2));

        assertThat(response.totalQuantity()).isEqualTo(2);
        assertThat(response.subtotal()).isEqualByComparingTo("6980000");
    }

    @Test
    void addCartItem_mergesQuantityForExistingVariant_andRejectsWhenExceedsStockOrMax20() {
        when(identityApi.requireActiveUser("uid-10")).thenReturn(activeUser());
        when(cartRepository.findByUserId(10L)).thenReturn(Optional.of(cart(50L, 10L)));
        when(cartItemRepository.findByCartIdAndVariantId(50L, 201L))
                .thenReturn(Optional.of(cartItem(1L, 50L, 201L, 15)));

        // Exceeds max 20 -> BadRequestException
        when(catalogApi.findVariantSnapshot(201L))
                .thenReturn(Optional.of(snapshot(201L, new BigDecimal("1000000"), 50, true)));
        assertThatThrownBy(() -> cartService.addCartItem("uid-10", new AddCartItemRequest(201L, 6)))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("20");

        // Within 20, but exceeds stock -> ConflictException
        when(catalogApi.findVariantSnapshot(201L))
                .thenReturn(Optional.of(snapshot(201L, new BigDecimal("1000000"), 16, true)));
        assertThatThrownBy(() -> cartService.addCartItem("uid-10", new AddCartItemRequest(201L, 2)))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("tồn kho");
    }

    @Test
    void addCartItem_whenVariantNotFoundOrInactive_throwsAppropriateException() {
        when(identityApi.requireActiveUser("uid-10")).thenReturn(activeUser());
        when(catalogApi.findVariantSnapshot(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> cartService.addCartItem("uid-10", new AddCartItemRequest(999L, 1)))
                .isInstanceOf(NotFoundException.class);

        when(catalogApi.findVariantSnapshot(202L))
                .thenReturn(Optional.of(snapshot(202L, new BigDecimal("1000000"), 5, false)));

        assertThatThrownBy(() -> cartService.addCartItem("uid-10", new AddCartItemRequest(202L, 1)))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void updateCartItem_rejectsOtherUsersItemAndInsufficientStock_andUpdatesOwnedItem() {
        when(identityApi.requireActiveUser("uid-10")).thenReturn(activeUser());
        when(cartRepository.findByUserId(10L)).thenReturn(Optional.of(cart(50L, 10L)));
        when(cartItemRepository.findByIdAndCartId(999L, 50L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> cartService.updateCartItem("uid-10", 999L, new UpdateCartItemRequest(2)))
                .isInstanceOf(NotFoundException.class);

        CartItem owned = cartItem(1L, 50L, 201L, 1);
        when(cartItemRepository.findByIdAndCartId(1L, 50L)).thenReturn(Optional.of(owned));
        when(catalogApi.findVariantSnapshot(201L))
                .thenReturn(Optional.of(snapshot(201L, new BigDecimal("1000000"), 3, true)));

        assertThatThrownBy(() -> cartService.updateCartItem("uid-10", 1L, new UpdateCartItemRequest(5)))
                .isInstanceOf(ConflictException.class);

        when(cartItemRepository.saveAndFlush(owned)).thenReturn(owned);
        when(cartItemRepository.findByCartIdOrderByIdAsc(50L)).thenReturn(List.of(owned));
        when(catalogApi.findVariantSnapshots(List.of(201L)))
                .thenReturn(Map.of(201L, snapshot(201L, new BigDecimal("1000000"), 3, true)));

        CartResponse updated = cartService.updateCartItem("uid-10", 1L, new UpdateCartItemRequest(3));
        assertThat(updated.totalQuantity()).isEqualTo(3);
        assertThat(updated.subtotal()).isEqualByComparingTo("3000000");
    }

    @Test
    void removeCartItem_deletesOwnedItemAndRejectsMissing() {
        when(identityApi.requireActiveUser("uid-10")).thenReturn(activeUser());
        when(cartRepository.findByUserId(10L)).thenReturn(Optional.of(cart(50L, 10L)));
        when(cartItemRepository.findByIdAndCartId(999L, 50L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> cartService.removeCartItem("uid-10", 999L))
                .isInstanceOf(NotFoundException.class);

        CartItem owned = cartItem(1L, 50L, 201L, 2);
        when(cartItemRepository.findByIdAndCartId(1L, 50L)).thenReturn(Optional.of(owned));
        when(cartItemRepository.findByCartIdOrderByIdAsc(50L)).thenReturn(List.of());

        CartResponse response = cartService.removeCartItem("uid-10", 1L);
        assertThat(response.items()).isEmpty();
        verify(cartItemRepository).delete(owned);
        verify(cartItemRepository).flush();
    }

    @Test
    void clearMyCart_andCartApiMethods_workAsExpected() {
        when(identityApi.requireActiveUser("uid-10")).thenReturn(activeUser());
        when(cartRepository.findByUserId(10L)).thenReturn(Optional.of(cart(50L, 10L)));
        when(cartItemRepository.findByCartIdOrderByIdAsc(50L)).thenReturn(List.of(
                cartItem(1L, 50L, 201L, 2)
        ));

        List<CartCheckoutItem> checkoutItems = cartService.getCartItemsForCheckout(10L);
        assertThat(checkoutItems).containsExactly(new CartCheckoutItem(1L, 201L, 2));

        cartService.clearMyCart("uid-10");
        verify(cartItemRepository).deleteByCartId(50L);
    }
}
