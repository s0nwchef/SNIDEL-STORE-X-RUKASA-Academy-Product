package com.snidel.store.payment.strategy;

import com.snidel.store.payment.domain.PaymentMethod;
import com.snidel.store.shared.exception.BadRequestException;
import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Component
public class PaymentStrategyFactory {

    private final Map<PaymentMethod, PaymentStrategy> strategies = new EnumMap<>(PaymentMethod.class);

    public PaymentStrategyFactory(List<PaymentStrategy> strategyList) {
        for (PaymentStrategy strategy : strategyList) {
            strategies.put(strategy.supportedMethod(), strategy);
        }
    }

    public PaymentStrategy getStrategy(PaymentMethod method) {
        PaymentStrategy strategy = strategies.get(method);
        if (strategy == null) {
            throw new BadRequestException("UNSUPPORTED_PAYMENT_METHOD", "Phương thức thanh toán không được hỗ trợ.", "paymentMethod");
        }
        return strategy;
    }
}
