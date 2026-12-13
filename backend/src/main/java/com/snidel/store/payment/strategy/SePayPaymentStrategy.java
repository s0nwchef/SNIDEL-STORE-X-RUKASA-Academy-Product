package com.snidel.store.payment.strategy;

import com.snidel.store.payment.api.PaymentSessionResponse;
import com.snidel.store.payment.domain.PaymentMethod;
import com.snidel.store.payment.domain.PaymentTransactionStatus;
import com.snidel.store.payment.domain.PaymentTransactionType;
import com.snidel.store.payment.entity.PaymentTransaction;
import com.snidel.store.payment.repository.PaymentTransactionRepository;
import com.snidel.store.shared.config.SePayProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class SePayPaymentStrategy implements PaymentStrategy {

    private final PaymentTransactionRepository paymentTransactionRepository;
    private final SePayProperties sePayProperties;

    @Override
    public PaymentMethod supportedMethod() {
        return PaymentMethod.SEPAY;
    }

    @Override
    public PaymentSessionResponse initiate(Long orderId, String orderCode, BigDecimal amount, int attempt) {
        String merchantRequestId = orderCode + "-" + attempt;
        PaymentTransaction tx = PaymentTransaction.builder()
                .orderId(orderId)
                .orderCode(orderCode)
                .provider(PaymentMethod.SEPAY)
                .type(PaymentTransactionType.PAYMENT)
                .merchantRequestId(merchantRequestId)
                .amount(amount)
                .currency("VND")
                .status(PaymentTransactionStatus.INITIATED)
                .build();
        paymentTransactionRepository.save(tx);

        Map<String, String> fields = new LinkedHashMap<>();
        fields.put("merchant", sePayProperties.merchantId());
        fields.put("operation", "PURCHASE");
        fields.put("payment_method", "BANK_TRANSFER");
        fields.put("order_amount", amount.toPlainString());
        fields.put("currency", "VND");
        fields.put("order_invoice_number", orderCode);
        fields.put("merchant_request_id", merchantRequestId);
        fields.put("order_description", "Thanh toan don hang " + orderCode);

        String signingData = fields.entrySet().stream()
                .map(e -> e.getKey() + "=" + e.getValue())
                .collect(Collectors.joining(","));
        String signature = HmacSigner.hmacSha256Hex(signingData, sePayProperties.secretKey());
        fields.put("signature", signature);

        return new PaymentSessionResponse(
                PaymentMethod.SEPAY,
                true,
                sePayProperties.checkoutUrl(),
                fields
        );
    }
}
