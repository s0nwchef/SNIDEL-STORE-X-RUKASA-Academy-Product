package com.snidel.store.shared.logging;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

class OrderCodeMdcFilterTest {

    private final OrderCodeMdcFilter filter = new OrderCodeMdcFilter();

    @AfterEach
    void clearMdc() {
        MDC.clear();
    }

    @Test
    void orderScopedRequest_setsMdcDuringChainAndClearsAfterwards() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/orders/SO-2026-123456");
        AtomicReference<String> seenInside = new AtomicReference<>();
        FilterChain chain = (req, res) -> seenInside.set(MDC.get(OrderCodeMdcFilter.MDC_KEY));

        filter.doFilter(request, new MockHttpServletResponse(), chain);

        assertThat(seenInside.get()).isEqualTo("SO-2026-123456");
        assertThat(MDC.get(OrderCodeMdcFilter.MDC_KEY)).isNull();
    }

    @Test
    void adminOrderPath_alsoExtractsOrderCode() {
        assertThat(OrderCodeMdcFilter.extractOrderCode("/api/v1/admin/orders/SO-2026-999999/refund"))
                .isEqualTo("SO-2026-999999");
        assertThat(OrderCodeMdcFilter.extractOrderCode("/api/v1/orders/guest")).isNull();
        assertThat(OrderCodeMdcFilter.extractOrderCode(null)).isNull();
    }
}
