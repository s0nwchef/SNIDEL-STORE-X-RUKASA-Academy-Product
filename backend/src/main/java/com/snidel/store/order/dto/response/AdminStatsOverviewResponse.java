package com.snidel.store.order.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record AdminStatsOverviewResponse(
        BigDecimal totalRevenue,
        long totalOrders,
        long pendingOrders,
        long completedOrders,
        List<TopSellingProductResponse> topProducts
) {
}
