package com.snidel.store.cart.service;

import com.snidel.store.cart.api.CartApi;
import com.snidel.store.cart.api.CartCheckoutItem;
import com.snidel.store.cart.dto.request.AddCartItemRequest;
import com.snidel.store.cart.dto.request.UpdateCartItemRequest;
import com.snidel.store.cart.dto.response.CartItemResponse;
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
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CartService implements CartApi {

    private static final int MAX_ITEM_QUANTITY = 20;

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final IdentityApi identityApi;
    private final CatalogApi catalogApi;

    @Transactional(readOnly = true)
    public CartResponse getMyCart(String firebaseUid) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        return cartRepository.findByUserId(user.id())
                .map(cart -> buildCartResponse(cart.getId()))
                .orElseGet(CartService::emptyCart);
    }

    @Transactional
    public CartResponse addCartItem(String firebaseUid, AddCartItemRequest request) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        VariantSnapshot snapshot = catalogApi.findVariantSnapshot(request.variantId())
                .orElseThrow(() -> new NotFoundException("VARIANT_NOT_FOUND", "Không tìm thấy phiên bản sản phẩm."));
        if (!snapshot.active()) {
            throw new ConflictException(
                    "VARIANT_UNAVAILABLE",
                    "Phiên bản sản phẩm hiện không còn kinh doanh.",
                    "variantId"
            );
        }

        Cart cart = getOrCreateCart(user.id());
        CartItem existing = cartItemRepository.findByCartIdAndVariantId(cart.getId(), request.variantId())
                .orElse(null);

        int targetQuantity = existing != null ? existing.getQuantity() + request.quantity() : request.quantity();
        if (targetQuantity > MAX_ITEM_QUANTITY) {
            throw new BadRequestException(
                    "CART_MAX_QUANTITY_EXCEEDED",
                    "Số lượng tối đa cho mỗi sản phẩm trong giỏ là 20.",
                    "quantity"
            );
        }
        if (snapshot.stock() < targetQuantity) {
            throw new ConflictException(
                    "OUT_OF_STOCK",
                    "Số lượng tồn kho không đủ cho biến thể đã chọn.",
                    "quantity"
            );
        }

        CartItem itemToSave;
        if (existing != null) {
            existing.setQuantity(targetQuantity);
            itemToSave = existing;
        } else {
            itemToSave = CartItem.builder()
                    .cartId(cart.getId())
                    .variantId(request.variantId())
                    .quantity(targetQuantity)
                    .build();
        }
        cartItemRepository.saveAndFlush(itemToSave);

        return buildCartResponse(cart.getId());
    }

    @Transactional
    public CartResponse updateCartItem(String firebaseUid, Long itemId, UpdateCartItemRequest request) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        CartItem item = findOwnedCartItemOrThrow(user.id(), itemId);

        VariantSnapshot snapshot = catalogApi.findVariantSnapshot(item.getVariantId())
                .filter(VariantSnapshot::active)
                .orElseThrow(() -> new ConflictException(
                        "VARIANT_UNAVAILABLE",
                        "Phiên bản sản phẩm hiện không còn kinh doanh.",
                        "variantId"
                ));

        if (snapshot.stock() < request.quantity()) {
            throw new ConflictException(
                    "OUT_OF_STOCK",
                    "Số lượng tồn kho không đủ cho biến thể đã chọn.",
                    "quantity"
            );
        }

        item.setQuantity(request.quantity());
        cartItemRepository.saveAndFlush(item);

        return buildCartResponse(item.getCartId());
    }

    @Transactional
    public CartResponse removeCartItem(String firebaseUid, Long itemId) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        CartItem item = findOwnedCartItemOrThrow(user.id(), itemId);
        Long cartId = item.getCartId();

        cartItemRepository.delete(item);
        cartItemRepository.flush();

        return buildCartResponse(cartId);
    }

    @Transactional
    public void clearMyCart(String firebaseUid) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        clearCartByUserId(user.id());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CartCheckoutItem> getCartItemsForCheckout(Long userId) {
        return cartRepository.findByUserId(userId)
                .map(cart -> cartItemRepository.findByCartIdOrderByIdAsc(cart.getId()).stream()
                        .map(item -> new CartCheckoutItem(item.getId(), item.getVariantId(), item.getQuantity()))
                        .toList())
                .orElseGet(List::of);
    }

    @Override
    @Transactional
    public void clearCartByUserId(Long userId) {
        cartRepository.findByUserId(userId)
                .ifPresent(cart -> cartItemRepository.deleteByCartId(cart.getId()));
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            try {
                return cartRepository.saveAndFlush(Cart.builder().userId(userId).build());
            } catch (DataIntegrityViolationException ex) {
                // Nếu hai request đồng thời tạo giỏ cho cùng user, đọc lại bản ghi vừa thắng cuộc
                return cartRepository.findByUserId(userId).orElseThrow(() -> ex);
            }
        });
    }

    private CartItem findOwnedCartItemOrThrow(Long userId, Long itemId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new NotFoundException("CART_ITEM_NOT_FOUND", "Không tìm thấy sản phẩm trong giỏ hàng."));
        return cartItemRepository.findByIdAndCartId(itemId, cart.getId())
                .orElseThrow(() -> new NotFoundException("CART_ITEM_NOT_FOUND", "Không tìm thấy sản phẩm trong giỏ hàng."));
    }

    private CartResponse buildCartResponse(Long cartId) {
        List<CartItem> rawItems = cartItemRepository.findByCartIdOrderByIdAsc(cartId);
        if (rawItems.isEmpty()) {
            return emptyCart();
        }

        List<Long> variantIds = rawItems.stream()
                .map(CartItem::getVariantId)
                .distinct()
                .toList();
        Map<Long, VariantSnapshot> snapshotById = catalogApi.findVariantSnapshots(variantIds);

        List<CartItemResponse> responseItems = new ArrayList<>(rawItems.size());
        int totalQuantity = 0;
        BigDecimal subtotal = BigDecimal.ZERO;

        for (CartItem item : rawItems) {
            VariantSnapshot snapshot = snapshotById.get(item.getVariantId());
            if (snapshot == null) {
                continue;
            }
            BigDecimal unitPrice = snapshot.unitPrice();
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
            int availableStock = snapshot.active() ? snapshot.stock() : 0;

            responseItems.add(new CartItemResponse(
                    item.getId(),
                    snapshot.variantId(),
                    snapshot.productId(),
                    snapshot.productName(),
                    snapshot.productSlug(),
                    snapshot.sku(),
                    snapshot.colorName(),
                    snapshot.size(),
                    snapshot.imageUrl(),
                    unitPrice,
                    item.getQuantity(),
                    availableStock,
                    lineTotal
            ));
            totalQuantity += item.getQuantity();
            subtotal = subtotal.add(lineTotal);
        }

        return new CartResponse(responseItems, totalQuantity, subtotal);
    }

    private static CartResponse emptyCart() {
        return new CartResponse(List.of(), 0, BigDecimal.ZERO);
    }
}
