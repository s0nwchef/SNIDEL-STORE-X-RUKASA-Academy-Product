package com.snidel.store.payment.strategy;

import com.snidel.store.payment.api.PaymentSessionResponse;
import com.snidel.store.payment.domain.PaymentMethod;
import com.snidel.store.payment.domain.PaymentTransactionStatus;
import com.snidel.store.payment.domain.PaymentTransactionType;
import com.snidel.store.payment.entity.PaymentTransaction;
import com.snidel.store.payment.repository.PaymentTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class CodPaymentStrategy implements PaymentStrategy {

    private final PaymentTransactionRepository paymentTransactionRepository;

    @Override
    public PaymentMethod supportedMethod() {
        return PaymentMethod.COD;
    }

    @Override
    public PaymentSessionResponse initiate(Long orderId, String orderCode, BigDecimal amount, int attempt) {
        PaymentTransaction tx = PaymentTransaction.builder()
                .orderId(orderId)
                .orderCode(orderCode)
                .provider(PaymentMethod.COD)
                .type(PaymentTransactionType.PAYMENT)
                .merchantRequestId(orderCode + "-COD-" + attempt)
                .amount(amount)
                .currency("VND")
                .status(PaymentTransactionStatus.PENDING)
                .build();
        paymentTransactionRepository.save(tx);

        return new PaymentSessionResponse(PaymentMethod.COD, false, null, null);
    }
}
