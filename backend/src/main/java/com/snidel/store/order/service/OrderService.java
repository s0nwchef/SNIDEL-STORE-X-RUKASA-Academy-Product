package com.snidel.store.order.service;

import com.snidel.store.cart.api.CartApi;
import com.snidel.store.cart.api.CartCheckoutItem;
import com.snidel.store.catalog.api.CatalogApi;
import com.snidel.store.catalog.api.VariantSnapshot;
import com.snidel.store.identity.api.AddressSnapshot;
import com.snidel.store.identity.api.AuthenticatedUser;
import com.snidel.store.identity.api.IdentityApi;
import com.snidel.store.order.api.OrderApi;
import com.snidel.store.order.domain.ActorType;
import com.snidel.store.order.domain.OrderStateMachine;
import com.snidel.store.order.domain.OrderStatus;
import com.snidel.store.order.domain.ShipmentStatus;
import com.snidel.store.order.dto.request.CancelOrderRequest;
import com.snidel.store.order.dto.request.GuestOrderItemInput;
import com.snidel.store.order.dto.request.GuestOrderLookupRequest;
import com.snidel.store.order.dto.request.PlaceGuestOrderRequest;
import com.snidel.store.order.dto.request.PlaceOrderRequest;
import com.snidel.store.order.dto.request.RefundOrderRequest;
import com.snidel.store.order.dto.request.TransitionOrderStatusRequest;
import com.snidel.store.order.dto.request.UpdateShipmentRequest;
import com.snidel.store.order.dto.request.UpsertShipmentRequest;
import com.snidel.store.order.dto.response.AdminStatsOverviewResponse;
import com.snidel.store.order.dto.response.OrderDetailResponse;
import com.snidel.store.order.dto.response.OrderItemResponse;
import com.snidel.store.order.dto.response.OrderStatusHistoryResponse;
import com.snidel.store.order.dto.response.OrderSummaryResponse;
import com.snidel.store.order.dto.response.PlaceOrderResponse;
import com.snidel.store.order.dto.response.RefundResponse;
import com.snidel.store.order.dto.response.ShipmentResponse;
import com.snidel.store.order.dto.response.TopSellingProductResponse;
import com.snidel.store.order.entity.Order;
import com.snidel.store.order.entity.OrderItem;
import com.snidel.store.order.entity.OrderStatusHistory;
import com.snidel.store.order.entity.Shipment;
import com.snidel.store.order.repository.OrderItemRepository;
import com.snidel.store.order.repository.OrderRepository;
import com.snidel.store.order.repository.OrderStatusHistoryRepository;
import com.snidel.store.order.repository.ShipmentRepository;
import com.snidel.store.payment.api.PaymentApi;
import com.snidel.store.payment.api.PaymentSessionResponse;
import com.snidel.store.payment.api.RefundResult;
import com.snidel.store.payment.domain.PaymentMethod;
import com.snidel.store.payment.domain.PaymentStatus;
import com.snidel.store.payment.domain.PaymentTransactionStatus;
import com.snidel.store.shared.config.SePayProperties;
import com.snidel.store.shared.dto.PageResponse;
import com.snidel.store.shared.event.OrderPlacedEvent;
import com.snidel.store.shared.event.OrderStatusChangedEvent;
import com.snidel.store.shared.event.PaymentWebhookVerifiedEvent;
import com.snidel.store.shared.exception.BadRequestException;
import com.snidel.store.shared.exception.ConflictException;
import com.snidel.store.shared.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.Year;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService implements OrderApi {

    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("2000000");
    private static final BigDecimal STANDARD_SHIPPING_FEE = new BigDecimal("30000");
    private static final int MAX_PAGE_SIZE = 50;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final ShipmentRepository shipmentRepository;
    private final OrderStateMachine stateMachine;
    private final IdentityApi identityApi;
    private final CatalogApi catalogApi;
    private final CartApi cartApi;
    private final PaymentApi paymentApi;
    private final SePayProperties sePayProperties;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public PlaceOrderResponse placeOrder(String firebaseUid, PlaceOrderRequest request, String idempotencyKey) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        String normalizedIdem = normalizeBlankToNull(idempotencyKey);

        if (normalizedIdem != null) {
            Order existing = orderRepository.findByUserIdAndIdempotencyKey(user.id(), normalizedIdem).orElse(null);
            if (existing != null) {
                if (existing.getPaymentMethod() != request.paymentMethod()) {
                    throw new ConflictException(
                            "IDEMPOTENCY_CONFLICT",
                            "Idempotency-Key đã được sử dụng với dữ liệu đơn hàng khác."
                    );
                }
                return new PlaceOrderResponse(
                        buildOrderDetail(existing),
                        new PaymentSessionResponse(existing.getPaymentMethod(), false, null, null)
                );
            }
        }

        List<CartCheckoutItem> cartItems = cartApi.getCartItemsForCheckout(user.id());
        if (cartItems.isEmpty()) {
            throw new BadRequestException("EMPTY_CART", "Giỏ hàng của bạn đang trống.", "items");
        }

        ShippingInfo shipping = resolveShippingInfo(user.id(), request);
        List<LineInput> lines = cartItems.stream()
                .map(ci -> new LineInput(ci.variantId(), ci.quantity()))
                .toList();

        PlaceOrderResponse response = createOrderInternal(
                user.id(),
                null,
                null,
                user.email(),
                shipping,
                request.paymentMethod(),
                normalizeBlankToNull(request.note()),
                normalizedIdem,
                lines
        );

        cartApi.clearCartByUserId(user.id());
        return response;
    }

    @Transactional
    public PlaceOrderResponse placeGuestOrder(PlaceGuestOrderRequest request, String idempotencyKey) {
        String normalizedEmail = request.guestEmail().trim().toLowerCase(Locale.ROOT);
        String normalizedPhone = request.guestPhone().trim();
        String normalizedIdem = normalizeBlankToNull(idempotencyKey);

        if (normalizedIdem != null) {
            Order existing = orderRepository.findByGuestEmailAndIdempotencyKey(normalizedEmail, normalizedIdem).orElse(null);
            if (existing != null) {
                if (existing.getPaymentMethod() != request.paymentMethod()) {
                    throw new ConflictException(
                            "IDEMPOTENCY_CONFLICT",
                            "Idempotency-Key đã được sử dụng với dữ liệu đơn hàng khác."
                    );
                }
                return new PlaceOrderResponse(
                        buildOrderDetail(existing),
                        new PaymentSessionResponse(existing.getPaymentMethod(), false, null, null)
                );
            }
        }

        // Gộp số lượng nếu guest gửi trùng variantId
        Map<Long, Integer> mergedQty = new LinkedHashMap<>();
        for (GuestOrderItemInput item : request.items()) {
            mergedQty.merge(item.variantId(), item.quantity(), Integer::sum);
        }
        List<LineInput> lines = mergedQty.entrySet().stream()
                .map(e -> new LineInput(e.getKey(), e.getValue()))
                .toList();

        ShippingInfo shipping = new ShippingInfo(
                request.recipientName().trim(),
                request.recipientPhone().trim(),
                request.shippingAddress().trim()
        );

        return createOrderInternal(
                null,
                normalizedEmail,
                normalizedPhone,
                normalizedEmail,
                shipping,
                request.paymentMethod(),
                normalizeBlankToNull(request.note()),
                normalizedIdem,
                lines
        );
    }

    @Transactional(readOnly = true)
    public OrderDetailResponse lookupGuestOrder(GuestOrderLookupRequest request) {
        String code = request.orderCode().trim();
        String contact = request.contact().trim();

        Order order = orderRepository.findByOrderCode(code)
                .orElseThrow(() -> new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng khớp với thông tin tra cứu."));

        boolean matchesEmail = order.getGuestEmail() != null
                && order.getGuestEmail().equalsIgnoreCase(contact);
        boolean matchesPhone = order.getGuestPhone() != null
                && order.getGuestPhone().equals(contact);

        if (!matchesEmail && !matchesPhone) {
            throw new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng khớp với thông tin tra cứu.");
        }
        return buildOrderDetail(order);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderSummaryResponse> listMyOrders(String firebaseUid, OrderStatus status, int page, int size) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), MAX_PAGE_SIZE));
        Page<Order> orders = status != null
                ? orderRepository.findByUserIdAndStatusOrderByCreatedAtDesc(user.id(), status, pageable)
                : orderRepository.findByUserIdOrderByCreatedAtDesc(user.id(), pageable);
        return toOrderSummaryPage(orders);
    }

    @Transactional(readOnly = true)
    public OrderDetailResponse getMyOrderDetail(String firebaseUid, String orderCode) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng."));

        boolean privileged = "STAFF".equals(user.role()) || "ADMIN".equals(user.role());
        if (!privileged && (order.getUserId() == null || !order.getUserId().equals(user.id()))) {
            throw new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng.");
        }
        return buildOrderDetail(order);
    }

    @Transactional
    public OrderDetailResponse cancelMyOrder(String firebaseUid, String orderCode, CancelOrderRequest request) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        Order order = orderRepository.findByOrderCodeForUpdate(orderCode)
                .orElseThrow(() -> new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng."));

        if (order.getUserId() == null || !order.getUserId().equals(user.id())) {
            throw new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng.");
        }

        OrderStatus previous = order.getStatus();
        stateMachine.validateTransition(previous, OrderStatus.CANCELLED, false);

        String reason = request != null ? normalizeBlankToNull(request.reason()) : null;
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelReason(reason != null ? reason : "Khách hàng yêu cầu hủy đơn.");
        order.setCancelledBy(ActorType.CUSTOMER);
        orderRepository.save(order);

        restockOrderItems(order.getId());
        paymentApi.markOrderPaymentsTerminal(order.getId(), PaymentTransactionStatus.CANCELLED);
        recordHistory(order.getId(), previous, OrderStatus.CANCELLED, ActorType.CUSTOMER, user.id(), order.getCancelReason());

        eventPublisher.publishEvent(new OrderStatusChangedEvent(
                order.getId(),
                order.getOrderCode(),
                order.getUserId(),
                user.email(),
                previous.name(),
                OrderStatus.CANCELLED.name(),
                order.getCancelReason()
        ));

        return buildOrderDetail(order);
    }

    @Transactional
    public PaymentSessionResponse retryPayment(String firebaseUid, String orderCode) {
        AuthenticatedUser user = identityApi.requireActiveUser(firebaseUid);
        Order order = orderRepository.findByOrderCodeForUpdate(orderCode)
                .orElseThrow(() -> new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng."));

        if (order.getUserId() == null || !order.getUserId().equals(user.id())) {
            throw new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng.");
        }
        if (order.getPaymentMethod() != PaymentMethod.SEPAY) {
            throw new ConflictException("PAYMENT_RETRY_NOT_ALLOWED", "Chỉ hỗ trợ tạo lại phiên thanh toán cho đơn SePay.");
        }
        if (order.getStatus() != OrderStatus.PENDING || order.getPaymentStatus() != PaymentStatus.UNPAID) {
            throw new ConflictException("PAYMENT_RETRY_NOT_ALLOWED", "Đơn hàng không còn ở trạng thái chờ thanh toán.");
        }
        if (order.getPaymentExpiresAt() == null || !Instant.now().isBefore(order.getPaymentExpiresAt())) {
            throw new ConflictException("PAYMENT_SESSION_EXPIRED", "Phiên thanh toán của đơn hàng đã hết hạn.");
        }

        return paymentApi.retrySePayPayment(order.getId(), order.getOrderCode(), order.getTotalAmount());
    }

    @EventListener
    @Transactional
    public void onPaymentWebhookVerified(PaymentWebhookVerifiedEvent event) {
        Order order = orderRepository.findByIdForUpdate(event.orderId()).orElse(null);
        if (order == null) {
            log.warn("PaymentWebhookVerifiedEvent received for missing orderId={}", event.orderId());
            return;
        }
        order.setPaymentStatus(PaymentStatus.PAID);
        orderRepository.save(order);
        if (event.lateWebhook()) {
            log.warn("Late SePay payment marked PAID for cancelled/rejected orderCode={} — queued for manual refund",
                    order.getOrderCode());
        }
    }

    @Transactional
    public void expireOrderById(Long orderId, String reason) {
        Order order = orderRepository.findByIdForUpdate(orderId).orElse(null);
        if (order == null || order.getStatus() != OrderStatus.PENDING) {
            return;
        }
        if (order.getPaymentMethod() == PaymentMethod.SEPAY && order.getPaymentStatus() != PaymentStatus.UNPAID) {
            return;
        }

        OrderStatus previous = order.getStatus();
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelReason(reason);
        order.setCancelledBy(ActorType.SYSTEM);
        orderRepository.save(order);

        restockOrderItems(order.getId());
        paymentApi.markOrderPaymentsTerminal(order.getId(), PaymentTransactionStatus.EXPIRED);
        recordHistory(order.getId(), previous, OrderStatus.CANCELLED, ActorType.SYSTEM, null, reason);

        eventPublisher.publishEvent(new OrderStatusChangedEvent(
                order.getId(),
                order.getOrderCode(),
                order.getUserId(),
                order.getGuestEmail(),
                previous.name(),
                OrderStatus.CANCELLED.name(),
                reason
        ));
    }

    // ==================== OrderApi (Admin) ====================

    @Override
    @Transactional(readOnly = true)
    public PageResponse<OrderSummaryResponse> listAdminOrders(
            OrderStatus status,
            PaymentStatus paymentStatus,
            int page,
            int size
    ) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), MAX_PAGE_SIZE));
        Page<Order> orders = orderRepository.findAdminOrders(status, paymentStatus, pageable);
        return toOrderSummaryPage(orders);
    }

    @Override
    @Transactional
    public OrderDetailResponse transitionOrderStatus(
            String actorFirebaseUid,
            String orderCode,
            TransitionOrderStatusRequest request
    ) {
        AuthenticatedUser actor = identityApi.requireActiveUser(actorFirebaseUid);
        ActorType actorType = "ADMIN".equals(actor.role()) ? ActorType.ADMIN : ActorType.STAFF;

        Order order = orderRepository.findByOrderCodeForUpdate(orderCode)
                .orElseThrow(() -> new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng."));

        OrderStatus previous = order.getStatus();
        OrderStatus target = request.targetStatus();
        boolean hasReturnedShipment = target == OrderStatus.DELIVERY_FAILED
                && shipmentRepository.existsByOrderIdAndStatus(order.getId(), ShipmentStatus.RETURNED);

        stateMachine.validateTransition(previous, target, hasReturnedShipment);

        String reason = normalizeBlankToNull(request.reason());
        order.setStatus(target);
        if (target == OrderStatus.CANCELLED || target == OrderStatus.REJECTED) {
            order.setCancelReason(reason);
            order.setCancelledBy(actorType);
            paymentApi.markOrderPaymentsTerminal(order.getId(), PaymentTransactionStatus.CANCELLED);
        }
        if (target == OrderStatus.COMPLETED
                && order.getPaymentMethod() == PaymentMethod.COD
                && order.getPaymentStatus() == PaymentStatus.UNPAID) {
            Instant now = Instant.now();
            order.setPaymentStatus(PaymentStatus.PAID);
            paymentApi.markCodPaymentSucceeded(order.getId(), now);
        }
        orderRepository.save(order);

        if (stateMachine.shouldRestockOnTransition(target, request.restock())) {
            restockOrderItems(order.getId());
        }

        recordHistory(order.getId(), previous, target, actorType, actor.id(), reason);

        eventPublisher.publishEvent(new OrderStatusChangedEvent(
                order.getId(),
                order.getOrderCode(),
                order.getUserId(),
                order.getGuestEmail(),
                previous.name(),
                target.name(),
                reason
        ));

        return buildOrderDetail(order);
    }

    @Override
    @Transactional
    public ShipmentResponse createShipment(String actorFirebaseUid, String orderCode, UpsertShipmentRequest request) {
        identityApi.requireActiveUser(actorFirebaseUid);
        Order order = orderRepository.findByOrderCodeForUpdate(orderCode)
                .orElseThrow(() -> new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng."));

        if (order.getStatus() != OrderStatus.CONFIRMED && order.getStatus() != OrderStatus.SHIPPING) {
            throw new ConflictException(
                    "INVALID_ORDER_STATE_FOR_SHIPMENT",
                    "Chỉ có thể tạo vận đơn cho đơn hàng ở trạng thái CONFIRMED hoặc SHIPPING."
            );
        }

        BigDecimal codAmount = request.codAmount() != null
                ? request.codAmount()
                : (order.getPaymentMethod() == PaymentMethod.COD ? order.getTotalAmount() : BigDecimal.ZERO);

        Shipment shipment = Shipment.builder()
                .orderId(order.getId())
                .carrier(request.carrier().trim())
                .trackingCode(normalizeBlankToNull(request.trackingCode()))
                .status(ShipmentStatus.CREATED)
                .shippingFeeActual(request.shippingFeeActual() != null ? request.shippingFeeActual() : BigDecimal.ZERO)
                .codAmount(codAmount)
                .build();
        Shipment saved = shipmentRepository.saveAndFlush(shipment);
        return toShipmentResponse(saved);
    }

    @Override
    @Transactional
    public ShipmentResponse updateShipment(String actorFirebaseUid, Long shipmentId, UpdateShipmentRequest request) {
        identityApi.requireActiveUser(actorFirebaseUid);
        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new NotFoundException("SHIPMENT_NOT_FOUND", "Không tìm thấy vận đơn."));

        if (request.trackingCode() != null) {
            shipment.setTrackingCode(normalizeBlankToNull(request.trackingCode()));
        }
        if (request.status() != null) {
            shipment.setStatus(request.status());
            if (request.status() == ShipmentStatus.IN_TRANSIT && shipment.getShippedAt() == null) {
                shipment.setShippedAt(Instant.now());
            }
            if (request.status() == ShipmentStatus.DELIVERED && shipment.getDeliveredAt() == null) {
                shipment.setDeliveredAt(Instant.now());
            }
        }
        if (request.codCollectedAt() != null) {
            shipment.setCodCollectedAt(request.codCollectedAt());
            Order order = orderRepository.findByIdForUpdate(shipment.getOrderId()).orElse(null);
            if (order != null
                    && order.getPaymentMethod() == PaymentMethod.COD
                    && order.getPaymentStatus() == PaymentStatus.UNPAID) {
                order.setPaymentStatus(PaymentStatus.PAID);
                orderRepository.save(order);
                paymentApi.markCodPaymentSucceeded(order.getId(), request.codCollectedAt());
            }
        }
        if (request.codRemittedAt() != null) {
            shipment.setCodRemittedAt(request.codRemittedAt());
        }

        Shipment saved = shipmentRepository.saveAndFlush(shipment);
        return toShipmentResponse(saved);
    }

    @Override
    @Transactional
    public RefundResponse refundOrder(String actorFirebaseUid, String orderCode, RefundOrderRequest request) {
        identityApi.requireActiveUser(actorFirebaseUid);
        Order order = orderRepository.findByOrderCodeForUpdate(orderCode)
                .orElseThrow(() -> new NotFoundException("ORDER_NOT_FOUND", "Không tìm thấy đơn hàng."));

        if (order.getPaymentStatus() != PaymentStatus.PAID
                && order.getPaymentStatus() != PaymentStatus.PARTIALLY_REFUNDED) {
            throw new ConflictException(
                    "ORDER_NOT_REFUNDABLE",
                    "Chỉ có thể hoàn tiền cho đơn hàng đã thanh toán (PAID hoặc PARTIALLY_REFUNDED)."
            );
        }

        RefundResult result = paymentApi.recordManualRefund(
                order.getId(),
                order.getOrderCode(),
                order.getTotalAmount(),
                request.amount(),
                request.reason(),
                request.providerTransactionId()
        );

        order.setPaymentStatus(result.orderPaymentStatus());
        orderRepository.save(order);

        return new RefundResponse(
                result.transactionId(),
                result.orderCode(),
                result.type(),
                result.status(),
                result.amount(),
                result.orderPaymentStatus(),
                result.refundReason(),
                result.createdAt()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public AdminStatsOverviewResponse getStatsOverview(Instant from, Instant to) {
        BigDecimal totalRevenue = orderRepository.sumCompletedRevenue(from, to);
        long totalOrders = orderRepository.countOrdersInRange(from, to);
        long pendingOrders = orderRepository.countOrdersByStatusInRange(OrderStatus.PENDING, from, to);
        long completedOrders = orderRepository.countOrdersByStatusInRange(OrderStatus.COMPLETED, from, to);
        List<TopSellingProductResponse> topProducts = orderItemRepository.findTopSellingProducts(
                from, to, PageRequest.of(0, 5)
        );
        return new AdminStatsOverviewResponse(
                totalRevenue != null ? totalRevenue : BigDecimal.ZERO,
                totalOrders,
                pendingOrders,
                completedOrders,
                topProducts
        );
    }

    // ==================== Internal Helpers ====================

    private PlaceOrderResponse createOrderInternal(
            Long userId,
            String guestEmail,
            String guestPhone,
            String notificationEmail,
            ShippingInfo shipping,
            PaymentMethod paymentMethod,
            String note,
            String idempotencyKey,
            List<LineInput> rawLines
    ) {
        // Sắp xếp theo variantId ASC để tránh deadlock khi trừ kho đồng thời
        List<LineInput> sortedLines = rawLines.stream()
                .sorted(Comparator.comparing(LineInput::variantId))
                .toList();

        List<Long> variantIds = sortedLines.stream().map(LineInput::variantId).toList();
        Map<Long, VariantSnapshot> snapshots = catalogApi.findVariantSnapshots(variantIds);

        BigDecimal subtotal = BigDecimal.ZERO;
        List<PreparedLine> preparedLines = new ArrayList<>(sortedLines.size());

        for (LineInput line : sortedLines) {
            VariantSnapshot snap = snapshots.get(line.variantId());
            if (snap == null) {
                throw new NotFoundException("VARIANT_NOT_FOUND", "Không tìm thấy phiên bản sản phẩm #" + line.variantId() + ".");
            }
            if (!snap.active()) {
                throw new ConflictException("VARIANT_UNAVAILABLE", "Sản phẩm " + snap.productName() + " hiện không còn kinh doanh.");
            }
            // Trừ tồn kho nguyên tử (atomic UPDATE stock = stock - qty WHERE stock >= qty)
            catalogApi.decreaseStockOrThrow(line.variantId(), line.quantity());

            BigDecimal lineTotal = snap.unitPrice().multiply(BigDecimal.valueOf(line.quantity()));
            subtotal = subtotal.add(lineTotal);
            preparedLines.add(new PreparedLine(snap, line.quantity(), lineTotal));
        }

        BigDecimal shippingFee = subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : STANDARD_SHIPPING_FEE;
        BigDecimal discountAmount = BigDecimal.ZERO;
        BigDecimal totalAmount = subtotal.add(shippingFee).subtract(discountAmount);

        Instant paymentExpiresAt = paymentMethod == PaymentMethod.SEPAY
                ? Instant.now().plus(sePayProperties.checkoutTtlMinutes(), ChronoUnit.MINUTES)
                : null;

        String orderCode = generateUniqueOrderCode();
        Order order = Order.builder()
                .orderCode(orderCode)
                .userId(userId)
                .guestEmail(guestEmail)
                .guestPhone(guestPhone)
                .status(OrderStatus.PENDING)
                .paymentMethod(paymentMethod)
                .paymentStatus(PaymentStatus.UNPAID)
                .paymentExpiresAt(paymentExpiresAt)
                .subtotal(subtotal)
                .shippingFee(shippingFee)
                .discountAmount(discountAmount)
                .totalAmount(totalAmount)
                .recipientName(shipping.recipientName())
                .recipientPhone(shipping.recipientPhone())
                .shippingAddressSnapshot(shipping.shippingAddress())
                .note(note)
                .idempotencyKey(idempotencyKey)
                .build();
        Order savedOrder = orderRepository.saveAndFlush(order);

        List<OrderItem> entities = new ArrayList<>(preparedLines.size());
        for (PreparedLine pl : preparedLines) {
            VariantSnapshot s = pl.snapshot();
            entities.add(OrderItem.builder()
                    .orderId(savedOrder.getId())
                    .productId(s.productId())
                    .variantId(s.variantId())
                    .productNameSnapshot(s.productName())
                    .skuSnapshot(s.sku())
                    .colorSnapshot(s.colorName())
                    .sizeSnapshot(s.size())
                    .imageUrlSnapshot(s.imageUrl())
                    .unitPrice(s.unitPrice())
                    .quantity(pl.quantity())
                    .lineTotal(pl.lineTotal())
                    .build());
        }
        orderItemRepository.saveAll(entities);
        recordHistory(savedOrder.getId(), null, OrderStatus.PENDING, ActorType.CUSTOMER, userId, "Đơn hàng mới được tạo.");

        PaymentSessionResponse paymentSession = paymentApi.initiatePayment(
                savedOrder.getId(),
                savedOrder.getOrderCode(),
                paymentMethod,
                totalAmount
        );

        eventPublisher.publishEvent(new OrderPlacedEvent(
                savedOrder.getId(),
                savedOrder.getOrderCode(),
                savedOrder.getUserId(),
                notificationEmail,
                savedOrder.getTotalAmount(),
                paymentMethod.name()
        ));

        return new PlaceOrderResponse(buildOrderDetail(savedOrder), paymentSession);
    }

    private ShippingInfo resolveShippingInfo(Long userId, PlaceOrderRequest request) {
        if (request.addressId() != null) {
            AddressSnapshot addr = identityApi.findAddressSnapshot(userId, request.addressId())
                    .orElseThrow(() -> new NotFoundException("ADDRESS_NOT_FOUND", "Không tìm thấy địa chỉ giao hàng đã chọn."));
            return new ShippingInfo(addr.recipientName(), addr.phone(), addr.formattedAddress());
        }
        String name = normalizeBlankToNull(request.recipientName());
        String phone = normalizeBlankToNull(request.recipientPhone());
        String address = normalizeBlankToNull(request.shippingAddress());
        if (name == null || phone == null || address == null) {
            throw new BadRequestException(
                    "SHIPPING_ADDRESS_REQUIRED",
                    "Vui lòng chọn địa chỉ đã lưu hoặc điền đầy đủ người nhận, SĐT và địa chỉ giao hàng.",
                    "addressId"
            );
        }
        return new ShippingInfo(name, phone, address);
    }

    private void restockOrderItems(Long orderId) {
        List<OrderItem> items = orderItemRepository.findByOrderIdOrderByIdAsc(orderId).stream()
                .sorted(Comparator.comparing(OrderItem::getVariantId))
                .toList();
        for (OrderItem item : items) {
            catalogApi.increaseStock(item.getVariantId(), item.getQuantity());
        }
    }

    private void recordHistory(
            Long orderId,
            OrderStatus from,
            OrderStatus to,
            ActorType actorType,
            Long actorUserId,
            String reason
    ) {
        historyRepository.save(OrderStatusHistory.builder()
                .orderId(orderId)
                .fromStatus(from)
                .toStatus(to)
                .actorType(actorType)
                .actorUserId(actorUserId)
                .reason(reason)
                .build());
    }

    private PageResponse<OrderSummaryResponse> toOrderSummaryPage(Page<Order> page) {
        List<Long> orderIds = page.getContent().stream().map(Order::getId).toList();
        Map<Long, Integer> itemCounts = new HashMap<>();
        if (!orderIds.isEmpty()) {
            for (OrderItem item : orderItemRepository.findByOrderIdIn(orderIds)) {
                itemCounts.merge(item.getOrderId(), item.getQuantity(), Integer::sum);
            }
        }
        Page<OrderSummaryResponse> mapped = page.map(o -> new OrderSummaryResponse(
                o.getOrderCode(),
                o.getStatus(),
                o.getPaymentMethod(),
                o.getPaymentStatus(),
                o.getTotalAmount(),
                itemCounts.getOrDefault(o.getId(), 0),
                o.getCreatedAt()
        ));
        return PageResponse.from(mapped);
    }

    private OrderDetailResponse buildOrderDetail(Order order) {
        List<OrderItemResponse> items = orderItemRepository.findByOrderIdOrderByIdAsc(order.getId()).stream()
                .map(i -> new OrderItemResponse(
                        i.getId(),
                        i.getProductId(),
                        i.getVariantId(),
                        i.getProductNameSnapshot(),
                        i.getSkuSnapshot(),
                        i.getColorSnapshot(),
                        i.getSizeSnapshot(),
                        i.getImageUrlSnapshot(),
                        i.getUnitPrice(),
                        i.getQuantity(),
                        i.getLineTotal()
                ))
                .toList();

        List<ShipmentResponse> shipments = shipmentRepository.findByOrderIdOrderByCreatedAtAscIdAsc(order.getId()).stream()
                .map(OrderService::toShipmentResponse)
                .toList();

        List<OrderStatusHistoryResponse> history = historyRepository.findByOrderIdOrderByCreatedAtAscIdAsc(order.getId()).stream()
                .map(h -> new OrderStatusHistoryResponse(
                        h.getFromStatus(),
                        h.getToStatus(),
                        h.getActorType(),
                        h.getReason(),
                        h.getCreatedAt()
                ))
                .toList();

        return new OrderDetailResponse(
                order.getOrderCode(),
                order.getStatus(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getPaymentExpiresAt(),
                order.getSubtotal(),
                order.getShippingFee(),
                order.getDiscountAmount(),
                order.getTotalAmount(),
                order.getRecipientName(),
                order.getRecipientPhone(),
                order.getShippingAddressSnapshot(),
                order.getNote(),
                order.getCancelReason(),
                order.getCancelledBy(),
                items,
                shipments,
                history,
                order.getCreatedAt()
        );
    }

    private static ShipmentResponse toShipmentResponse(Shipment s) {
        return new ShipmentResponse(
                s.getId(),
                s.getCarrier(),
                s.getTrackingCode(),
                s.getStatus(),
                s.getShippingFeeActual(),
                s.getCodAmount(),
                s.getCodCollectedAt(),
                s.getCodRemittedAt(),
                s.getShippedAt(),
                s.getDeliveredAt(),
                s.getCreatedAt()
        );
    }

    private String generateUniqueOrderCode() {
        int year = Year.now(ZoneOffset.UTC).getValue();
        for (int attempt = 0; attempt < 10; attempt++) {
            int seq = 100000 + RANDOM.nextInt(900000);
            String candidate = "SO-" + year + "-" + seq;
            if (!orderRepository.existsByOrderCode(candidate)) {
                return candidate;
            }
        }
        return "SO-" + year + "-" + (Instant.now().toEpochMilli() % 1_000_000L);
    }

    private static String normalizeBlankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private record LineInput(Long variantId, int quantity) {
    }

    private record PreparedLine(VariantSnapshot snapshot, int quantity, BigDecimal lineTotal) {
    }

    private record ShippingInfo(String recipientName, String recipientPhone, String shippingAddress) {
    }
}
