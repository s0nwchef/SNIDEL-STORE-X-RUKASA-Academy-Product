package com.snidel.store.notification.listener;

import com.snidel.store.notification.channel.NotificationChannelFactory;
import com.snidel.store.notification.domain.NotificationType;
import com.snidel.store.shared.event.OrderPlacedEvent;
import com.snidel.store.shared.event.OrderStatusChangedEvent;
import com.snidel.store.shared.event.PaymentOutcomeEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
public class NotificationEventListener {

    private final NotificationChannelFactory channelFactory;

    @Async("appTaskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onOrderPlaced(OrderPlacedEvent event) {
        channelFactory.dispatchAll(
                event.userId(),
                event.recipientEmail(),
                NotificationType.ORDER_PLACED,
                "Đặt hàng thành công " + event.orderCode(),
                "Đơn hàng " + event.orderCode() + " tổng giá trị " + event.totalAmount().toPlainString()
                        + " VND (" + event.paymentMethod() + ") đã được ghi nhận.",
                event.orderCode()
        );
    }

    @Async("appTaskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onOrderStatusChanged(OrderStatusChangedEvent event) {
        NotificationType type = switch (event.toStatus()) {
            case "CONFIRMED" -> NotificationType.ORDER_CONFIRMED;
            case "SHIPPING" -> NotificationType.ORDER_SHIPPING;
            case "COMPLETED" -> NotificationType.ORDER_COMPLETED;
            case "CANCELLED" -> NotificationType.ORDER_CANCELLED;
            case "REJECTED" -> NotificationType.ORDER_REJECTED;
            case "DELIVERY_FAILED" -> NotificationType.DELIVERY_FAILED;
            default -> NotificationType.ORDER_PLACED;
        };
        String body = "Đơn hàng " + event.orderCode() + " đã chuyển sang trạng thái " + event.toStatus() + "."
                + (event.reason() != null && !event.reason().isBlank() ? " Lý do: " + event.reason() : "");
        channelFactory.dispatchAll(
                event.userId(),
                event.recipientEmail(),
                type,
                "Cập nhật đơn hàng " + event.orderCode(),
                body,
                event.orderCode()
        );
    }

    @Async("appTaskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT, fallbackExecution = true)
    public void onPaymentOutcome(PaymentOutcomeEvent event) {
        NotificationType type = event.succeeded()
                ? NotificationType.PAYMENT_SUCCEEDED
                : NotificationType.PAYMENT_FAILED;
        String title = event.succeeded()
                ? "Thanh toán thành công " + event.orderCode()
                : "Thanh toán thất bại " + event.orderCode();
        channelFactory.dispatchAll(
                event.userId(),
                event.recipientEmail(),
                type,
                title,
                event.detail(),
                event.orderCode()
        );
    }
}
