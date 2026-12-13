package com.snidel.store.admin.controller;

import com.snidel.store.catalog.api.CatalogApi;
import com.snidel.store.identity.api.IdentityApi;
import com.snidel.store.order.api.OrderApi;
import com.snidel.store.order.dto.response.AdminStatsOverviewResponse;
import com.snidel.store.shared.config.SecurityConfig;
import com.snidel.store.shared.dto.PageMeta;
import com.snidel.store.shared.dto.PageResponse;
import com.snidel.store.shared.exception.GlobalExceptionHandler;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        AdminCatalogController.class,
        AdminOrderController.class,
        AdminUserController.class,
        AdminStatsController.class
})
@Import({SecurityConfig.class, GlobalExceptionHandler.class})
@TestPropertySource(properties = {
        "app.cors.allowed-origins=http://localhost:5173",
        "app.firebase.project-id=snidel-asa-ruka-store",
        "app.firebase.jwk-set-uri=https://example.com/jwks"
})
class AdminControllersTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean private CatalogApi catalogApi;
    @MockitoBean private OrderApi orderApi;
    @MockitoBean private IdentityApi identityApi;
    @MockitoBean private JwtDecoder jwtDecoder;

    @Test
    void adminEndpoints_enforceRbacStrictly() throws Exception {
        // No token -> 401
        mockMvc.perform(get("/api/v1/admin/stats/overview"))
                .andExpect(status().isUnauthorized());

        // CUSTOMER -> 403
        mockMvc.perform(get("/api/v1/admin/stats/overview")
                        .with(jwt().jwt(j -> j.subject("uid-cust")).authorities(new SimpleGrantedAuthority("ROLE_CUSTOMER"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // STAFF -> 403 on /admin/users (ADMIN only)
        mockMvc.perform(get("/api/v1/admin/users")
                        .with(jwt().jwt(j -> j.subject("uid-staff")).authorities(new SimpleGrantedAuthority("ROLE_STAFF"))))
                .andExpect(status().isForbidden());

        verifyNoInteractions(orderApi, identityApi);
    }

    @Test
    void staffCanAccessStatsAndSoftDeleteProduct_adminCanListUsers() throws Exception {
        when(orderApi.getStatsOverview(any(), any())).thenReturn(
                new AdminStatsOverviewResponse(new BigDecimal("10000000"), 5, 1, 4, List.of())
        );
        when(identityApi.listUsers(eq(null), eq(null), eq(0), eq(20)))
                .thenReturn(new PageResponse<>(List.of(), new PageMeta(0, 20, 0L, 0, false)));

        mockMvc.perform(get("/api/v1/admin/stats/overview")
                        .with(jwt().jwt(j -> j.subject("uid-staff")).authorities(new SimpleGrantedAuthority("ROLE_STAFF"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRevenue").value(10000000));

        mockMvc.perform(delete("/api/v1/admin/products/10")
                        .with(jwt().jwt(j -> j.subject("uid-staff")).authorities(new SimpleGrantedAuthority("ROLE_STAFF"))))
                .andExpect(status().isNoContent());
        verify(catalogApi).softDeleteProduct(10L);

        mockMvc.perform(get("/api/v1/admin/users")
                        .with(jwt().jwt(j -> j.subject("uid-admin")).authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.meta.size").value(20));
    }
}
