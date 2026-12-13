package com.snidel.store.order.controller;

import com.snidel.store.order.domain.OrderStatus;
import com.snidel.store.order.dto.request.CancelOrderRequest;
import com.snidel.store.order.dto.request.GuestOrderLookupRequest;
import com.snidel.store.order.dto.request.PlaceGuestOrderRequest;
import com.snidel.store.order.dto.request.PlaceOrderRequest;
import com.snidel.store.order.dto.response.OrderDetailResponse;
import com.snidel.store.order.dto.response.OrderSummaryResponse;
import com.snidel.store.order.dto.response.PlaceOrderResponse;
import com.snidel.store.order.service.OrderService;
import com.snidel.store.payment.api.PaymentSessionResponse;
import com.snidel.store.shared.dto.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PlaceOrderResponse placeOrder(
            @AuthenticationPrincipal Jwt jwt,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @Valid @RequestBody PlaceOrderRequest request
    ) {
        return orderService.placeOrder(jwt.getSubject(), request, idempotencyKey);
    }

    @GetMapping
    public PageResponse<OrderSummaryResponse> listMyOrders(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return orderService.listMyOrders(jwt.getSubject(), status, page, size);
    }

    @PostMapping("/guest")
    @ResponseStatus(HttpStatus.CREATED)
    public PlaceOrderResponse placeGuestOrder(
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @Valid @RequestBody PlaceGuestOrderRequest request
    ) {
        return orderService.placeGuestOrder(request, idempotencyKey);
    }

    @PostMapping("/guest/lookup")
    public OrderDetailResponse lookupGuestOrder(@Valid @RequestBody GuestOrderLookupRequest request) {
        return orderService.lookupGuestOrder(request);
    }

    @GetMapping("/{orderCode}")
    public OrderDetailResponse getMyOrderDetail(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String orderCode
    ) {
        return orderService.getMyOrderDetail(jwt.getSubject(), orderCode);
    }

    @PostMapping("/{orderCode}/cancel")
    public OrderDetailResponse cancelMyOrder(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String orderCode,
            @RequestBody(required = false) @Valid CancelOrderRequest request
    ) {
        return orderService.cancelMyOrder(jwt.getSubject(), orderCode, request);
    }

    @PostMapping("/{orderCode}/payment/retry")
    public PaymentSessionResponse retryPayment(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String orderCode
    ) {
        return orderService.retryPayment(jwt.getSubject(), orderCode);
    }
}
