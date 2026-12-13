package com.snidel.store.order.domain;

import com.snidel.store.shared.exception.ConflictException;
import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

@Component
public class OrderStateMachine {

    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED_TRANSITIONS = new EnumMap<>(OrderStatus.class);

    static {
        ALLOWED_TRANSITIONS.put(OrderStatus.PENDING, EnumSet.of(
                OrderStatus.CONFIRMED, OrderStatus.CANCELLED, OrderStatus.REJECTED
        ));
        ALLOWED_TRANSITIONS.put(OrderStatus.CONFIRMED, EnumSet.of(
                OrderStatus.SHIPPING, OrderStatus.CANCELLED, OrderStatus.REJECTED
        ));
        ALLOWED_TRANSITIONS.put(OrderStatus.SHIPPING, EnumSet.of(
                OrderStatus.COMPLETED, OrderStatus.DELIVERY_FAILED
        ));
        ALLOWED_TRANSITIONS.put(OrderStatus.COMPLETED, EnumSet.noneOf(OrderStatus.class));
        ALLOWED_TRANSITIONS.put(OrderStatus.CANCELLED, EnumSet.noneOf(OrderStatus.class));
        ALLOWED_TRANSITIONS.put(OrderStatus.REJECTED, EnumSet.noneOf(OrderStatus.class));
        ALLOWED_TRANSITIONS.put(OrderStatus.DELIVERY_FAILED, EnumSet.noneOf(OrderStatus.class));
    }

    public void validateTransition(OrderStatus current, OrderStatus target, boolean hasReturnedShipment) {
        if (current == target) {
            throw new ConflictException(
                    "INVALID_ORDER_TRANSITION",
                    "Đơn hàng đã ở trạng thái " + target + "."
            );
        }
        Set<OrderStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(current, EnumSet.noneOf(OrderStatus.class));
        if (!allowed.contains(target)) {
            throw new ConflictException(
                    "INVALID_ORDER_TRANSITION",
                    "Không thể chuyển trạng thái đơn hàng từ " + current + " sang " + target + "."
            );
        }
        if (target == OrderStatus.DELIVERY_FAILED && !hasReturnedShipment) {
            throw new ConflictException(
                    "SHIPMENT_NOT_RETURNED",
                    "Chỉ được chuyển đơn sang DELIVERY_FAILED khi vận đơn đã có trạng thái RETURNED (hàng đã hoàn về kho)."
            );
        }
    }

    public boolean shouldRestockOnTransition(OrderStatus target, Boolean restockFlag) {
        return switch (target) {
            case CANCELLED, REJECTED -> true;
            case DELIVERY_FAILED -> restockFlag == null || restockFlag;
            default -> false;
        };
    }
}
