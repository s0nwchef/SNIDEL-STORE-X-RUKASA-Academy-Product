# Kiến trúc Module & Luồng nghiệp vụ — SNIDEL × ASA & RUKA Store

> Tài liệu kiến trúc tầng ứng dụng cho Backend (`com.snidel.store`), tuân thủ `BE-DB-RULES.md` Mục 3 & Mục 6 và đã cập nhật theo **Gói A (14 bảng — v3)**.

---

## 1. Sơ đồ phụ thuộc giữa các Module (Modular Monolith — DAG không chu trình)

Một JVM, một cơ sở dữ liệu MySQL, nhưng chia package theo **nghiệp vụ** (`package-by-feature`). Đồ thị phụ thuộc giữ chuẩn **DAG (không vòng lặp)**: Module A chỉ gọi Module B qua cổng `<B>.api`, còn chiều phản hồi từ `payment` về `order` đi qua **Domain Event đồng bộ trong cùng transaction** (không tạo phụ thuộc vòng `order <-> payment`).

```mermaid
flowchart LR
    subgraph Shared["shared (Config, Security, ProblemDetail, Base, Events)"]
    end

    Identity["identity\n(users, addresses, Firebase JWT sync)"]
    Catalog["catalog\n(categories, products, variants, images)"]
    Cart["cart\n(carts, cart_items)"]
    Order["order\n(orders, items, history, shipments, state machine)"]
    Payment["payment\n(Strategy: COD / SePay Sandbox, Refund)"]
    Notification["notification\n(in-app + email @Async)"]
    Admin["admin\n(stats, quản trị qua api)"]

    Cart -->|catalog.api| Catalog
    Cart -->|identity.api| Identity

    Order -->|catalog.api| Catalog
    Order -->|cart.api| Cart
    Order -->|identity.api| Identity
    Order -->|payment.api| Payment

    Payment -.->|PaymentWebhookVerifiedEvent\n@EventListener đồng bộ cùng tx| Order

    Admin -->|identity.api| Identity
    Admin -->|catalog.api| Catalog
    Admin -->|order.api| Order
    Admin -->|payment.api| Payment

    Order -.->|OrderPlacedEvent\nOrderStatusChangedEvent\n@Async AFTER_COMMIT| Notification
    Payment -.->|PaymentSucceededEvent\nPaymentFailedEvent\n@Async AFTER_COMMIT| Notification

    Identity --> Shared
    Catalog --> Shared
    Cart --> Shared
    Order --> Shared
    Payment --> Shared
    Notification --> Shared
    Admin --> Shared
```

### Quy tắc ranh giới
1. Mỗi module chỉ chứa các package con chuẩn: root controller, `service`, `repository`, `entity`, `dto/`, `event/`, `api/`.
2. Mọi lớp giao tiếp ra ngoài module đặt trong `<module>.api` (interface Facade + DTO `record` công khai).
3. `shared/` không import ngược bất kỳ module nghiệp vụ nào; các event hợp đồng dùng chung giữa `payment` → `order` (`PaymentWebhookVerifiedEvent`...) đặt trong `shared/event/` hoặc `payment/api/event/` để không phát sinh vòng phụ thuộc.
4. Nếu sau này tách Microservices, ưu tiên tách `notification` hoặc `payment` vì hai module này đã giao tiếp hoàn toàn qua event và `api/`.

---

## 2. Vòng đời đơn hàng (Order State Machine) & Vận đơn

```mermaid
stateDiagram-v2
    [*] --> PENDING : Khách đặt hàng (placeOrder)
    PENDING --> CONFIRMED : Staff/Admin xác nhận
    PENDING --> CANCELLED : Khách tự hủy hoặc Hệ thống tự hủy quá hạn (hoàn tồn kho)
    PENDING --> REJECTED : Staff/Admin từ chối (hoàn tồn kho)

    CONFIRMED --> SHIPPING : Staff/Admin tạo vận đơn & bàn giao vận chuyển
    CONFIRMED --> CANCELLED : Hủy trước khi giao (hoàn tồn kho)
    CONFIRMED --> REJECTED : Từ chối đơn (hoàn tồn kho)

    SHIPPING --> COMPLETED : Giao thành công (shipments.status = DELIVERED)
    SHIPPING --> DELIVERY_FAILED : Chỉ sau khi shipments.status = RETURNED (hoàn kho nếu restock=true)

    COMPLETED --> [*]
    CANCELLED --> [*]
    REJECTED --> [*]
    DELIVERY_FAILED --> [*]
```

### Luật chuyển trạng thái, Vận đơn & Audit Trail
- Mọi chuyển đổi trạng thái chỉ đi qua **một** method duy nhất trong `OrderStateMachine` / `OrderService.transitionStatus(...)`.
- Mỗi lần chuyển trạng thái (kể cả lúc mới tạo đơn `null -> PENDING`) **bắt buộc** ghi một bản ghi vào `order_status_history` (`from_status`, `to_status`, `actor_type`, `actor_user_id`, `reason`) trong **cùng transaction**.
- Chuyển sai trạng thái hợp lệ → ném `ConflictException` (HTTP `409`, mã `ORDER_INVALID_STATE_TRANSITION`).
- **Quy tắc `DELIVERY_FAILED` & Vận đơn (`shipments`):**
  - Khi shipper báo giao thất bại trên đường, `shipments.status` chuyển thành `FAILED`, còn **`orders.status` vẫn giữ ở `SHIPPING`** (chưa hoàn kho để tránh bán trùng khi hàng chưa về shop).
  - Staff chỉ được chuyển `orders.status -> DELIVERY_FAILED` **khi `shipments.status` đã là `RETURNED`** (kho đã nhận lại kiện hàng). Hỗ trợ cờ `restock` (mặc định `true`; đặt `false` nếu hàng hư hỏng không thể nhập lại kho bán).
- Khi chuyển sang `CANCELLED` hoặc `REJECTED` từ `PENDING` / `CONFIRMED`, hoàn tồn kho nguyên tử trong cùng transaction (`increaseStock`, tự tăng `version = version + 1`).

---

## 3. Luồng tích hợp đặc thù (Auth, Concurrency & Payment)

### 3.1 Firebase Auth + MySQL Users (Cách B)
1. Client (Web/App) đăng nhập bằng Firebase SDK (Email/Password hoặc Google) → nhận `Firebase ID Token` (JWT RS256).
2. BE (`SecurityConfig`) cấu hình `oauth2ResourceServer(oauth2 -> oauth2.jwt(...))` xác thực chữ ký RSA qua Google JWKS (`https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com`), kiểm tra `iss` = `https://securetoken.google.com/<projectId>` và `aud` = `<projectId>`.
3. Sau khi đăng nhập (và mỗi khi người dùng vừa xác thực email xong — FE gọi `getIdToken(true)` làm mới token), client gọi `POST /api/v1/auth/sync`:
   - BE trích `firebaseUid` (`sub`), `email`, `email_verified`, `name`, `picture` từ `Jwt`, chuẩn hóa email (`trim().toLowerCase()`).
   - Upsert bản ghi trong `users` (mặc định `role = CUSTOMER`, `status = ACTIVE`).
   - **Bảo mật gộp đơn Guest:** Chạy bước gộp `orders` (`user_id IS NULL AND guest_email = :email`) ở **mỗi lần `/auth/sync`** khi claim `email_verified == true`, không chỉ chạy ở lần tạo user đầu tiên. Nếu chưa verified thì giữ nguyên `user_id = NULL` để tránh lộ PII.
4. Guest tra cứu đơn công khai (`POST /api/v1/orders/guest/lookup`) bắt buộc khớp **cặp** `orderCode` + (`guestEmail` hoặc `guestPhone`), kèm rate limit theo IP để chống dò mã.
5. `CurrentUserResolver` ánh xạ `firebaseUid` → `UserPrincipal(userId, role, status)` từ MySQL. Nếu `status == LOCKED`, từ chối bằng HTTP `423 Locked`.

### 3.2 Chống bán vượt tồn, Deadlock & Đặt trùng (Drop Limited)
1. **Chống đặt trùng (`Idempotency-Key`):** `POST /api/v1/orders` và `/guest` nhận header tùy chọn `Idempotency-Key` (UUID từ FE).
   - Nếu key đã tồn tại cho cùng user / `guest_email`: kiểm tra hash/fingerprint payload; **trùng payload** → trả lại đơn cũ (`200`/`201` idempotent); **khác payload** → ném `ConflictException` (`409 IDEMPOTENCY_KEY_CONFLICT`), tuyệt đối không trả nhầm đơn cũ.
2. **Chống Deadlock:** Khi đặt đơn có nhiều sản phẩm, `OrderService` sắp xếp danh sách item theo **`variant_id ASC`** trước khi gọi câu lệnh trừ kho nguyên tử.
3. **Trừ kho nguyên tử + `@Version`:** Dùng `UPDATE product_variants SET stock = stock - :qty, version = version + 1 WHERE id = :id AND stock >= :qty`. Nếu trả về `0` dòng → ném `ConflictException` (`OUT_OF_STOCK`).
4. **Transaction ngắn:** Không gọi API ngoài (SePay REST, SMTP mail) bên trong `@Transactional` đang giữ lock `product_variants`.

### 3.3 Thanh toán COD, SePay Sandbox, Job Hết hạn, Retry & Hoàn tiền
1. **COD (`CodPaymentStrategy`):**
   - Khi đặt hàng: tạo `PaymentTransaction` (`provider = COD`, `type = PAYMENT`, `status = PENDING`), `orders.payment_status = UNPAID`.
   - Khi shipper thu tiền (`shipments.cod_collected_at` được ghi) hoặc khi đơn `COD` chuyển sang `COMPLETED`: tự động cập nhật `PaymentTransaction -> SUCCEEDED` (kèm `paid_at`) và `orders.payment_status -> PAID` trong cùng transaction.
   - **Chống giữ kho ảo bằng COD:** Job `@Scheduled` định kỳ hủy đơn `COD` ở trạng thái `PENDING` quá ngưỡng cấu hình (mặc định 48 giờ chưa được xác nhận, `cancelled_by = SYSTEM`) và giới hạn số đơn `PENDING` tối đa theo user/SĐT.
2. **SePay Sandbox (`SePayPaymentStrategy`) & Thanh toán lại (`Retry`):**
   - Đặt hàng chọn `SEPAY`: tạo `Order` (`PENDING`, `paymentStatus = UNPAID`, `paymentExpiresAt = now + 15..30 phút`), tạo `PaymentTransaction` (`type = PAYMENT`, `status = INITIATED`, `merchant_request_id = <orderCode>-1`), ký form `HMAC-SHA256` gửi tới `https://pay-sandbox.sepay.vn/v1/checkout/init`.
   - **Thanh toán lại (`POST /api/v1/orders/{orderCode}/payment/retry`):** Cho phép khách tạo phiên thanh toán mới nếu đơn vẫn `PENDING` + `UNPAID` và `now < paymentExpiresAt` (không gia hạn vô hạn `paymentExpiresAt`), sinh bản ghi `PaymentTransaction` mới với `merchant_request_id = <orderCode>-<attempt>`.
3. **Race giữa Job hết hạn (Stock TTL) & IPN Webhook:**
   - Cả Job `@Scheduled` (quét `PENDING` + `SEPAY` + `UNPAID` + `payment_expires_at < NOW()`) và SePay Webhook đều phải khóa bi quan dòng đơn (`SELECT ... FOR UPDATE`) trước khi kiểm tra trạng thái hiện tại trong transaction.
   - **IPN Webhook (`POST /api/v1/payments/sepay/webhook`):**
     - Đọc **raw body bytes**, xác thực `X-SePay-Signature` (`sha256=<hex>`) từ `timestamp + "." + rawBody` bằng `MessageDigest.isEqual`, kiểm tra `X-SePay-Timestamp` lệch ≤ 5 phút.
     - **Idempotency:** Insert/cập nhật theo `(provider = 'SEPAY', provider_transaction_id)` dựa vào unique constraint và bắt `DuplicateKeyException` (`DataIntegrityViolationException`) thay vì "check-then-insert"; nếu trùng thì trả HTTP `200` `{"success": true}`.
     - **Lệch số tiền:** Nếu số tiền webhook khác `order.totalAmount`, lưu `PaymentTransaction` với `status = AMOUNT_MISMATCH` (không đánh dấu `PAID`) để `STAFF`/`ADMIN` xử lý.
     - **Webhook đến muộn (sau khi đơn đã `CANCELLED` quá hạn):** Vẫn lưu `PaymentTransaction (SUCCEEDED)`, cập nhật `orders.payment_status = PAID` (không cộng/trừ lại tồn kho) và phát thông báo cảnh báo ưu tiên cho `ADMIN`/`STAFF` đưa vào hàng đợi hoàn tiền.
     - **Khớp hợp lệ trên đơn `PENDING`:** Cập nhật `PaymentTransaction -> SUCCEEDED`, phát `PaymentWebhookVerifiedEvent` **đồng bộ trong cùng transaction** để `order` cập nhật `orders.payment_status = PAID`, rồi trả HTTP `200` `{"success": true}`.
4. **Hàng đợi hoàn tiền & Ràng buộc `Refund`:**
   - Không cần cột thừa: mọi đơn ở trạng thái `CANCELLED`, `REJECTED` hoặc `DELIVERY_FAILED` mà `payment_status IN ('PAID', 'PARTIALLY_REFUNDED')` chính là **hàng đợi hoàn tiền** cho Admin (`GET /api/v1/admin/orders`).
   - `POST /api/v1/admin/orders/{orderCode}/refund` **chỉ ghi nhận** việc staff đã chuyển tiền hoàn thủ công (không tự động gọi API chuyển tiền ngân hàng). Service khóa dòng đơn (`SELECT ... FOR UPDATE`), kiểm tra `SUM(succeeded_refunds) + amount <= paid_amount`, tạo `PaymentTransaction (type = REFUND, related_transaction_id)`, và cập nhật `orders.payment_status` sang `PARTIALLY_REFUNDED` hoặc `REFUNDED`. Nếu hoàn tiền cho đơn đã `COMPLETED`, chỉ ghi nhận dòng tiền, không hoàn kho (chưa có luồng RMA).

---

## 4. Danh sách Domain Events

| Event | Phát ra từ | Cơ chế lắng nghe | Hành động |
|---|---|---|---|
| `PaymentWebhookVerifiedEvent` | `payment` | `@EventListener` (**đồng bộ, cùng transaction**) tại `order` | Cập nhật `orders.payment_status = PAID` (phá vòng phụ thuộc `order <-> payment`) |
| `OrderPlacedEvent` | `order` | `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` tại `notification` | Gửi email xác nhận; tạo `notifications` (`ORDER_PLACED`) **chỉ khi `userId != null`** |
| `OrderStatusChangedEvent` | `order` | `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` tại `notification` | Tạo thông báo (`ORDER_CONFIRMED`, `ORDER_SHIPPING`, `ORDER_COMPLETED`, `ORDER_CANCELLED`, `ORDER_REJECTED`, `DELIVERY_FAILED`) **chỉ khi `userId != null`** |
| `PaymentSucceededEvent` | `payment` | `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` tại `notification` | Tạo thông báo `PAYMENT_SUCCEEDED` (**chỉ khi `userId != null`**) |
| `PaymentFailedEvent` | `payment` | `@TransactionalEventListener(AFTER_COMMIT)` + `@Async` tại `notification` | Tạo thông báo `PAYMENT_FAILED` (**chỉ khi `userId != null`**) |

*(Ghi chú: mọi giá trị chuỗi rỗng `""` ở các cột nullable có `UNIQUE` phải được chuẩn hóa thành `NULL` ở tầng Service/DTO trước khi persist.)*

---

## 5. Bảng tổng hợp 8 Design Pattern bắt buộc (Môn Kiến trúc & TK PM)

| STT | Pattern | Vị trí triển khai dự kiến | Vì sao dùng (1 dòng cho ADR / báo cáo) |
|---|---|---|---|
| 1 | **Strategy** | `payment/strategy/PaymentStrategy` (`CodPaymentStrategy`, `SePayPaymentStrategy`), `order/pricing/ShippingFeeStrategy` | Tách biệt thuật toán xử lý từng phương thức thanh toán và tính phí giao hàng để thêm cổng mới không sửa luồng đặt hàng. |
| 2 | **Factory** | `payment/factory/PaymentStrategyFactory`, `notification/factory/NotificationChannelFactory` | Đóng gói logic chọn đúng implementation theo `PaymentMethod` hoặc kênh thông báo tại runtime thay cho `if/else` rải rác. |
| 3 | **Observer / Domain Event** | `ApplicationEventPublisher` + `PaymentWebhookVerifiedEvent` (sync) + `notification/listener/*` (`@Async AFTER_COMMIT`) | Phá phụ thuộc vòng `order <-> payment` và tách hiệu ứng phụ gửi thông báo/email sau khi commit DB. |
| 4 | **Repository** | Spring Data JPA (`UserRepository`, `ProductRepository`, `OrderRepository`, `ShipmentRepository`, ...) | Trừu tượng hóa truy vấn dữ liệu và cô lập tầng persistence khỏi nghiệp vụ service. |
| 5 | **DTO / Mapper** | `dto/request/*`, `dto/response/*` (Java `record`), mapper thuần | Bảo vệ entity khỏi lộ ra ngoài API, kiểm soát dữ liệu đầu vào/ra và ngăn lỗi lazy-loading/vòng lặp serialize. |
| 6 | **State** | `order/domain/OrderStatus` + `OrderStateMachine` | Ràng buộc tập chuyển trạng thái hợp lệ của đơn hàng tại một chỗ duy nhất và tự động ghi `order_status_history`. |
| 7 | **Facade** | `<module>/api/*` (`CatalogApi`, `IdentityApi`, `CartApi`, `OrderApi`, `PaymentApi`) | Cung cấp cổng giao tiếp tối giản giữa các module trong Modular Monolith, ẩn chi tiết nội bộ và sẵn sàng tách service sau này. |
| 8 | **Singleton** | Các `@Service`, `@Component`, `@Configuration` do Spring IoC quản lý | Tái sử dụng các bean stateless trên toàn bộ ứng dụng, tiết kiệm bộ nhớ cho container free-tier. |
