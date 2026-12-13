package com.snidel.store.order.domain;

import com.snidel.store.shared.exception.ConflictException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class OrderStateMachineTest {

    private final OrderStateMachine stateMachine = new OrderStateMachine();

    @Test
    void validTransitions_pass() {
        assertThatCode(() -> stateMachine.validateTransition(OrderStatus.PENDING, OrderStatus.CONFIRMED, false)).doesNotThrowAnyException();
        assertThatCode(() -> stateMachine.validateTransition(OrderStatus.PENDING, OrderStatus.CANCELLED, false)).doesNotThrowAnyException();
        assertThatCode(() -> stateMachine.validateTransition(OrderStatus.CONFIRMED, OrderStatus.SHIPPING, false)).doesNotThrowAnyException();
        assertThatCode(() -> stateMachine.validateTransition(OrderStatus.SHIPPING, OrderStatus.COMPLETED, false)).doesNotThrowAnyException();
        assertThatCode(() -> stateMachine.validateTransition(OrderStatus.SHIPPING, OrderStatus.DELIVERY_FAILED, true)).doesNotThrowAnyException();
    }

    @Test
    void deliveryFailed_withoutReturnedShipment_throwsConflict() {
        assertThatThrownBy(() -> stateMachine.validateTransition(OrderStatus.SHIPPING, OrderStatus.DELIVERY_FAILED, false))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("RETURNED");
    }

    @Test
    void terminalStateTransition_throwsConflict() {
        assertThatThrownBy(() -> stateMachine.validateTransition(OrderStatus.COMPLETED, OrderStatus.CANCELLED, false))
                .isInstanceOf(ConflictException.class);
        assertThatThrownBy(() -> stateMachine.validateTransition(OrderStatus.CANCELLED, OrderStatus.CONFIRMED, false))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void restockRules_followPolicy() {
        assertThat(stateMachine.shouldRestockOnTransition(OrderStatus.CANCELLED, false)).isTrue();
        assertThat(stateMachine.shouldRestockOnTransition(OrderStatus.REJECTED, false)).isTrue();
        assertThat(stateMachine.shouldRestockOnTransition(OrderStatus.DELIVERY_FAILED, null)).isTrue();
        assertThat(stateMachine.shouldRestockOnTransition(OrderStatus.DELIVERY_FAILED, false)).isFalse();
        assertThat(stateMachine.shouldRestockOnTransition(OrderStatus.COMPLETED, true)).isFalse();
    }
}
