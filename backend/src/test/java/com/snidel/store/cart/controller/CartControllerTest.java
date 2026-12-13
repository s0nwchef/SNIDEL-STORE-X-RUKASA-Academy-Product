package com.snidel.store.cart.controller;

import com.snidel.store.cart.dto.response.CartItemResponse;
import com.snidel.store.cart.dto.response.CartResponse;
import com.snidel.store.cart.service.CartService;
import com.snidel.store.shared.config.SecurityConfig;
import com.snidel.store.shared.exception.ConflictException;
import com.snidel.store.shared.exception.GlobalExceptionHandler;
import com.snidel.store.shared.exception.NotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = CartController.class)
@Import({SecurityConfig.class, GlobalExceptionHandler.class})
@TestPropertySource(properties = {
        "app.cors.allowed-origins=http://localhost:5173",
        "app.firebase.project-id=snidel-asa-ruka-store",
        "app.firebase.jwk-set-uri=https://example.com/jwks"
})
class CartControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CartService cartService;
    @MockitoBean
    private JwtDecoder jwtDecoder;

    private CartResponse sampleCart() {
        CartItemResponse item = new CartItemResponse(
                11L,
                1L,
                1L,
                "Napoleon & Gobelin Duo Jacket",
                "napoleon-gobelin-duo",
                "SN-1023-NGJ-IVR-F",
                "Ivory",
                "FREE",
                "https://snidel.com/assets/snidel-1023-napoleon-ivory.jpg",
                new BigDecimal("3490000"),
                2,
                12,
                new BigDecimal("6980000")
        );
        return new CartResponse(List.of(item), 2, new BigDecimal("6980000"));
    }

    @Test
    void getCart_withoutToken_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/cart"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(cartService);
    }

    @Test
    void getCart_withValidJwt_returns200WithCartPayload() throws Exception {
        when(cartService.getMyCart("uid-1")).thenReturn(sampleCart());

        mockMvc.perform(get("/api/v1/cart").with(jwt().jwt(j -> j.subject("uid-1"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalQuantity").value(2))
                .andExpect(jsonPath("$.subtotal").value(6980000))
                .andExpect(jsonPath("$.items[0].sku").value("SN-1023-NGJ-IVR-F"));
    }

    @Test
    void addCartItem_invalidQuantity_returns400ValidationError() throws Exception {
        mockMvc.perform(post("/api/v1/cart/items")
                        .with(jwt().jwt(j -> j.subject("uid-1")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"variantId\":1,\"quantity\":25}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.field").value("quantity"));

        verifyNoInteractions(cartService);
    }

    @Test
    void addCartItem_outOfStock_returns409Conflict() throws Exception {
        when(cartService.addCartItem(eq("uid-1"), any()))
                .thenThrow(new ConflictException("OUT_OF_STOCK", "Số lượng tồn kho không đủ cho biến thể đã chọn.", "quantity"));

        mockMvc.perform(post("/api/v1/cart/items")
                        .with(jwt().jwt(j -> j.subject("uid-1")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"variantId\":1,\"quantity\":5}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("OUT_OF_STOCK"))
                .andExpect(jsonPath("$.field").value("quantity"));
    }

    @Test
    void updateCartItem_validPayload_returns200() throws Exception {
        when(cartService.updateCartItem(eq("uid-1"), eq(11L), any())).thenReturn(sampleCart());

        mockMvc.perform(patch("/api/v1/cart/items/11")
                        .with(jwt().jwt(j -> j.subject("uid-1")))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"quantity\":2}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].id").value(11));
    }

    @Test
    void removeCartItem_returns200OrNotFound404() throws Exception {
        when(cartService.removeCartItem("uid-1", 11L)).thenReturn(new CartResponse(List.of(), 0, BigDecimal.ZERO));
        when(cartService.removeCartItem("uid-1", 999L))
                .thenThrow(new NotFoundException("CART_ITEM_NOT_FOUND", "Không tìm thấy sản phẩm trong giỏ hàng."));

        mockMvc.perform(delete("/api/v1/cart/items/11").with(jwt().jwt(j -> j.subject("uid-1"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalQuantity").value(0));

        mockMvc.perform(delete("/api/v1/cart/items/999").with(jwt().jwt(j -> j.subject("uid-1"))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CART_ITEM_NOT_FOUND"));
    }

    @Test
    void clearCart_returns204NoContent() throws Exception {
        mockMvc.perform(delete("/api/v1/cart").with(jwt().jwt(j -> j.subject("uid-1"))))
                .andExpect(status().isNoContent());

        verify(cartService).clearMyCart("uid-1");
    }
}
