package com.snidel.store.admin.controller;

import com.snidel.store.order.api.OrderApi;
import com.snidel.store.order.dto.response.AdminStatsOverviewResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/v1/admin/stats")
@RequiredArgsConstructor
public class AdminStatsController {

    private final OrderApi orderApi;

    @GetMapping("/overview")
    public AdminStatsOverviewResponse getOverview(
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to
    ) {
        return orderApi.getStatsOverview(from, to);
    }
}
