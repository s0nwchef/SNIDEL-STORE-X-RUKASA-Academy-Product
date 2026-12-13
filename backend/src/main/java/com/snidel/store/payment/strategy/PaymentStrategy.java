package com.snidel.store.payment.strategy;

import com.snidel.store.payment.api.PaymentSessionResponse;
import com.snidel.store.payment.domain.PaymentMethod;

import java.math.BigDecimal;

public interface PaymentStrategy {

    PaymentMethod supportedMethod();

    PaymentSessionResponse initiate(Long orderId, String orderCode, BigDecimal amount, int attempt);
}
