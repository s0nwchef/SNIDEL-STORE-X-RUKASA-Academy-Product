package com.snidel.store.order.scheduler;

import com.snidel.store.order.repository.OrderRepository;
import com.snidel.store.order.service.OrderLifecycleService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class OrderExpirationScheduler {

    private final OrderRepository orderRepository;
    private final OrderLifecycleService orderLifecycleService;
    private final Clock clock;

    @Scheduled(fixedDelayString = "${app.scheduler.sepay-expiry-ms:60000}")
    public void expireUnpaidSePayOrders() {
        List<Long> expiredIds = orderRepository.findExpiredSePayOrderIds(Instant.now(clock));
        for (Long id : expiredIds) {
            try {
                orderLifecycleService.expireOrderById(id, "Tự động hủy do quá thời hạn thanh toán SePay.");
            } catch (Exception ex) {
                log.warn("Không thể tự hủy đơn SePay hết hạn orderId={}: {}", id, ex.getMessage());
            }
        }
    }

    @Scheduled(fixedDelayString = "${app.scheduler.cod-expiry-ms:1800000}")
    public void expireStaleCodOrders() {
        Instant cutoff = Instant.now(clock).minus(48, ChronoUnit.HOURS);
        List<Long> staleIds = orderRepository.findStaleCodOrderIds(cutoff);
        for (Long id : staleIds) {
            try {
                orderLifecycleService.expireOrderById(id, "Tự động hủy đơn COD chưa xác nhận quá 48 giờ.");
            } catch (Exception ex) {
                log.warn("Không thể tự hủy đơn COD quá hạn orderId={}: {}", id, ex.getMessage());
            }
        }
    }
}
