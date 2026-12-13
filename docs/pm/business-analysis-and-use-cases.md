# Phân tích Nghiệp vụ & Danh sách Use Case — SNIDEL × ASA & RUKA Store

> **Phạm vi tài liệu:** Đặc tả nghiệp vụ đầy đủ và danh sách Use Case chuẩn hóa cho hệ thống **Store Web + App (Expo Universal)** và **Backend (Spring Boot Modular Monolith + MySQL 14 bảng — Gói A)**, đồng bộ 100% với [openapi.yaml](../../openapi.yaml), [erd.md](../architecture/erd.md), [module-architecture.md](../architecture/module-architecture.md) và [schema-backlog.md](../architecture/schema-backlog.md).  
> **Cập nhật:** 2026-12-13

---

## 1. Tổng quan nghiệp vụ & Phạm vi hệ thống

### 1.1 Bối cảnh sản phẩm
- **Thương hiệu & Bộ sưu tập:** Cửa hàng thời trang trực tuyến **SNIDEL × ASA & RUKA**, phục vụ đồng thời hai đợt capsule chủ đạo từ landing page (`1023 · MY SELECT` và `1201 · HOLIDAY EDITION`) cùng các nhãn biên tập `ASA_EDIT`, `RUKA_EDIT`, `DUO_EDIT`.
- **Tách biệt hệ thống:**
  - **Landing Page** (`snidel-asa-ruka/`): Trang giới thiệu editorial giữ nguyên ở repo riêng; nút **Store** trỏ sang ứng dụng bán hàng.
  - **Store Web & Mobile App** (`store-app/`): Codebase Expo Router universal (Web trên Vercel + Android/iOS APK/Expo Go), chỉ giao tiếp với Backend qua `openapi.yaml`. Giao diện và thông báo tiếng Việt, tiền tệ VND (`vi-VN`), hiển thị múi giờ `Asia/Ho_Chi_Minh`.
  - **Backend & Database** (`backend/`): Java 21 + Spring Boot Modular Monolith (8 module: `identity`, `catalog`, `cart`, `order`, `payment`, `notification`, `admin`, `shared`) + MySQL 8+ (14 bảng, Flyway, UTC).

### 1.2 Các tác nhân (Actors)
| Tác nhân | Vai trò / Nguồn xác thực | Phạm vi quyền hạn |
|---|---|---|
| **Guest** | Khách chưa đăng nhập | Xem danh mục/sản phẩm/biến thể, quản lý giỏ tạm phía client, đặt hàng không cần tài khoản (Guest Checkout), tra cứu đơn bằng cặp `orderCode + email/phone`, đăng ký/đăng nhập Firebase. |
| **Customer** | `role = CUSTOMER` (Firebase Auth JWT) | Quản lý hồ sơ & sổ địa chỉ, giỏ hàng server, đặt hàng, thanh toán SePay/retry, xem/hủy đơn của chính mình, nhận & đọc thông báo in-app. |
| **Staff** | `role = STAFF` (Firebase Auth JWT) | Toàn quyền vận hành cửa hàng: CRUD danh mục/sản phẩm/biến thể/ảnh, xem & xử lý vòng đời đơn hàng, tạo & cập nhật vận đơn, đối soát COD, ghi nhận hoàn tiền thủ công, xem thống kê. |
| **Admin** | `role = ADMIN` (Firebase Auth JWT) | Toàn quyền của `Staff` + quản lý danh sách người dùng, cấp/đổi vai trò (`CUSTOMER`/`STAFF`/`ADMIN`), khóa/mở khóa tài khoản (`LOCKED`). |
| **System / External** | Firebase Auth, SePay Sandbox, `@Scheduled`, SMTP | Xác thực JWT qua Google JWKS, gửi IPN Webhook thanh toán, chạy job hủy đơn quá hạn (SePay TTL & COD 48h), xử lý Domain Event gửi thông báo & email bất đồng bộ. |

---

## 2. Phân tích 7 Quy trình nghiệp vụ cốt lõi

### Quy trình 1: Khám phá sản phẩm & Chọn biến thể màu/size
- Sản phẩm phân loại theo `categories` (`ACTIVE`/`HIDDEN`), gắn `edition_code` (`1023`/`1201`) và `edit_label` (`ASA_EDIT`/`RUKA_EDIT`/`DUO_EDIT`).
- Một sản phẩm có nhiều `product_variants` theo tổ hợp `(color_name, size)` với `sku`, giá bán chính thức `price`, giá niêm yết gốc gạch ngang `compare_at_price` (nếu đang giảm giá) và tồn kho `stock`.
- `products.base_price` là giá khởi điểm hiển thị ("từ ..."), được `CatalogService` tự động đồng bộ bằng `MIN(price)` của các biến thể `ACTIVE`.
- Ảnh (`product_images`) gắn theo `color_name` hoặc ảnh chung; khi chọn màu trên giao diện, ảnh đổi tương ứng theo màu đó.

### Quy trình 2: Xác thực Firebase Auth & Gộp đơn Guest an toàn
- Client đăng nhập Email/Mật khẩu hoặc Google trực tiếp qua Firebase Auth SDK để lấy `Firebase ID Token` (JWT RS256).
- Backend xác thực JWT stateless bằng Google JWKS; sau khi đăng nhập (và sau khi xác thực email — FE gọi `getIdToken(true)`), client gọi `POST /api/v1/auth/sync`.
- BE upsert bản ghi `users` theo `firebase_uid`, chuẩn hóa email chữ thường, áp dụng `role` và `status` từ MySQL (nếu `LOCKED` trả `423 Locked`).
- **Gộp đơn Guest:** Chỉ gộp các đơn `orders` có `user_id IS NULL AND guest_email = :email` về tài khoản người dùng khi claim `email_verified == true` trong JWT, và thực hiện kiểm tra gộp ở **mỗi** lần `/auth/sync` (phòng trường hợp lần đăng nhập đầu chưa xác thực email).

### Quy trình 3: Giỏ hàng & Đặt hàng (Member vs Guest Checkout)
- **Không tin giá từ client:** `cart_items` không lưu giá; cả khi xem giỏ lẫn khi đặt hàng, Backend tự lấy giá mới nhất từ `catalog.api`, tự tính `subtotal`, `shipping_fee`, `total_amount` và snapshot toàn bộ thông tin sản phẩm vào `order_items`, địa chỉ nhận vào `orders`.
- **Chống đặt trùng (`Idempotency-Key`):** Endpoint đặt hàng nhận header `Idempotency-Key` (UUID). Nếu trùng key và trùng payload → trả lại đơn cũ; trùng key nhưng **khác payload** → trả `409 IDEMPOTENCY_KEY_CONFLICT`.
- **Chống bán vượt tồn & Deadlock:** Sắp xếp item theo `variant_id ASC` trước khi chạy `UPDATE product_variants SET stock = stock - :qty, version = version + 1 WHERE id = :id AND stock >= :qty`. Trả về `0` dòng → ném `409 OUT_OF_STOCK`.
- **Sinh mã đơn & Tra cứu Guest:** `order_code` sinh ở server dạng `SO-<YYYY>-<ID/SEQ>-<4_HEX>` khó đoán; Guest tra cứu đơn bắt buộc gửi đúng **cặp** `orderCode + (guestEmail | guestPhone)` kèm rate limit.

### Quy trình 4: Thanh toán `COD` & `SePay Sandbox`
- Áp dụng **Strategy + Factory** (`CodPaymentStrategy`, `SePayPaymentStrategy`):
  - **COD:** Tạo `PaymentTransaction (PENDING)`. Khi shipper thu tiền (`shipments.cod_collected_at` được ghi) hoặc đơn chuyển sang `COMPLETED`, hệ thống tự động đánh dấu `PaymentTransaction -> SUCCEEDED` và `orders.payment_status -> PAID`. Có job `@Scheduled` hủy đơn `COD` ở trạng thái `PENDING` quá 48 giờ để tránh giữ kho ảo.
  - **SePay Sandbox:** Tạo đơn đặt `orders.payment_expires_at` (TTL 15–30 phút), tạo `PaymentTransaction (INITIATED, merchant_request_id = <orderCode>-1)`, ký `HMAC-SHA256` trả về `checkoutUrl` + `formFields`. Nếu phiên lỗi, khách có thể gọi `POST /api/v1/orders/{orderCode}/payment/retry` trong thời hạn `payment_expires_at` (không gia hạn vô hạn), tạo `merchant_request_id` mới (`-2`, `-3`...).
  - **IPN Webhook & Chống Race:** Cả job hết hạn và webhook đều khóa bi quan dòng đơn (`SELECT ... FOR UPDATE`). Webhook đọc raw body bytes, xác thực `X-SePay-Signature` (`timestamp + "." + rawBody`), kiểm tra `X-SePay-Timestamp` lệch ≤ 5 phút, chống trùng bằng `uk_payment_provider_tx` (bắt `DuplicateKeyException`). Nếu lệch tiền → lưu `AMOUNT_MISMATCH`; nếu đến muộn sau khi đơn đã `CANCELLED` quá hạn → lưu `SUCCEEDED` + `orders.payment_status = PAID` (không đụng tồn kho) để vào hàng đợi hoàn tiền; nếu hợp lệ trên đơn `PENDING` → phát `PaymentWebhookVerifiedEvent` **đồng bộ cùng transaction** để `order` cập nhật `PAID` (giữ DAG không vòng lặp `order <-> payment`), trả HTTP `200 {"success": true}`.

### Quy trình 5: Vòng đời đơn hàng & Vận đơn (`shipments`)
- Vòng đời `OrderStatus`: `PENDING → CONFIRMED → SHIPPING → COMPLETED`, cùng các nhánh kết thúc `CANCELLED`, `REJECTED`, `DELIVERY_FAILED`.
- Mọi chuyển trạng thái đi qua `OrderStateMachine` duy nhất và ghi `order_status_history` trong cùng transaction.
- **Vận đơn & Giao thất bại:** Khi bàn giao hàng, Staff tạo vận đơn (`shipments`) và chuyển đơn sang `SHIPPING`. Nếu shipper giao thất bại trên đường, chỉ `shipments.status` chuyển thành `FAILED`, còn **đơn hàng vẫn ở `SHIPPING`**. Staff chỉ được chuyển đơn sang `DELIVERY_FAILED` (hoàn tồn kho) **khi `shipments.status = RETURNED`** (kiện hàng đã về kho), kèm cờ `restock` (`true` mặc định, `false` nếu hàng hư hỏng).

### Quy trình 6: Hủy đơn & Hàng đợi hoàn tiền thủ công
- Khách chỉ được hủy đơn khi ở `PENDING` hoặc `CONFIRMED` (`cancelled_by = CUSTOMER`, hoàn kho nguyên tử).
- Mọi đơn ở trạng thái `CANCELLED`, `REJECTED` hoặc `DELIVERY_FAILED` mà `payment_status IN ('PAID', 'PARTIALLY_REFUNDED')` tự động hợp thành **hàng đợi hoàn tiền** cho Staff/Admin.
- `POST /api/v1/admin/orders/{orderCode}/refund` **chỉ ghi nhận sổ sách** việc nhân viên đã chuyển khoản hoàn tiền thủ công (không tự chuyển tiền ngân hàng); kiểm tra khóa dòng đơn `SUM(succeeded_refunds) + amount <= paid_amount` và cập nhật `PARTIALLY_REFUNDED`/`REFUNDED`. Nếu hoàn tiền cho đơn đã `COMPLETED`, chỉ ghi nhận dòng tiền, không hoàn kho.

### Quy trình 7: Quản trị Catalog, User, Thông báo & Thống kê
- **Catalog:** Tạo/sửa danh mục, sản phẩm, biến thể, URL ảnh; xóa mềm sản phẩm đặt `deleted_at`, `status = HIDDEN` và đổi `slug` thành `<slug>__deleted_<id>` (slug gốc tối đa 190 ký tự).
- **Thông báo:** Domain Event (`AFTER_COMMIT` + `@Async`) tạo `notifications` cho user đăng nhập (bỏ qua tạo bản ghi in-app nếu `userId == null` đối với đơn Guest, chỉ gửi email).
- **Thống kê:** `GET /api/v1/admin/stats/overview` trả tổng doanh thu, tổng đơn, đơn chờ xử lý, đơn hoàn tất, top sản phẩm bán chạy theo khoảng thời gian UTC.

---

## 3. Sơ đồ Use Case tổng quan

```mermaid
flowchart LR
    Guest([Guest])
    Customer([Customer])
    Staff([Staff])
    Admin([Admin])
    System([System / SePay / Jobs])

    Customer -.->|kế thừa| Guest
    Admin -.->|kế thừa| Staff

    subgraph Storefront["A. Guest & Khách mua sắm"]
        UC_Browse["UC001–UC004: Xem Store, Danh mục,\nTìm/Lọc SP, Chọn màu & size"]
        UC_GuestOrder["UC005–UC007: Giỏ tạm, Guest Checkout,\nTra cứu đơn Guest"]
        UC_Auth["UC008–UC010: Đăng ký, Đăng nhập\nEmail/Google, Quên MK (Firebase)"]
    end

    subgraph Member["B. Customer (Đã đăng nhập)"]
        UC_Profile["UC011–UC012: Hồ sơ & Sổ địa chỉ"]
        UC_Cart["UC013–UC015: Giỏ hàng Server"]
        UC_MyOrder["UC016–UC021: Đặt đơn, SePay/Retry,\nXem & Hủy đơn của tôi"]
        UC_Notif["UC022–UC024: Thông báo & Đăng xuất"]
    end

    subgraph Operations["C. Staff (Vận hành & Thống kê)"]
        UC_CatalogAdmin["UC025–UC031: CRUD Danh mục,\nSản phẩm (xóa mềm), Biến thể, Ảnh"]
        UC_OrderAdmin["UC032–UC037: Xử lý đơn, Vận đơn,\nĐối soát COD & Hoàn tiền thủ công"]
        UC_Stats["UC038: Thống kê doanh thu & Top SP"]
    end

    subgraph AdminMgmt["D. Admin (Quản trị hệ thống)"]
        UC_Users["UC039–UC040: Quản lý User, Role, Khóa/Mở"]
    end

    subgraph Auto["E. Hệ thống & Tích hợp"]
        UC_Sys["UC041–UC046: IPN Webhook SePay,\nJob hết hạn SePay/COD, Events, Email, Health"]
    end

    Guest --> UC_Browse
    Guest --> UC_GuestOrder
    Guest --> UC_Auth

    Customer --> UC_Profile
    Customer --> UC_Cart
    Customer --> UC_MyOrder
    Customer --> UC_Notif

    Staff --> UC_CatalogAdmin
    Staff --> UC_OrderAdmin
    Staff --> UC_Stats

    Admin --> UC_Users
    System --> UC_Sys
```

---

## 4. Danh sách Use Case chi tiết (46 MVP + 7 Backlog)

### Nhóm A — Guest (`UC001`–`UC010`)
| Mã | Nhóm | Tên Use Case | Ràng buộc nghiệp vụ & Điểm cần kiểm tra | API (`openapi.yaml`) | Module / Bảng CSDL |
|---|---|---|---|---|---|
| `UC001` | A – Guest | Xem trang chủ Store & Bộ sưu tập | Hiển thị hero/featured capsule `1023` & `1201`, lọc nhanh `ASA_EDIT` / `RUKA_EDIT` / `DUO_EDIT`; phân biệt trạng thái loading/lỗi/rỗng; tải trang đạt mục tiêu hiệu năng | `GET /api/v1/categories`<br>`GET /api/v1/products` | `catalog` (`categories`, `products`, `product_images`) |
| `UC002` | A – Guest | Xem danh sách danh mục công khai | Chỉ trả các danh mục có `status = ACTIVE`, sắp xếp theo `display_order`; mảng rỗng trả `200 []` | `GET /api/v1/categories` | `catalog` (`categories`) |
| `UC003` | A – Guest | Tìm kiếm, lọc và phân trang sản phẩm | Lọc theo từ khóa `q`, `categorySlug`, `editionCode`, `editLabel`, `minPrice`, `maxPrice`; phân trang `page/size/sort`; không lỗi N+1; chỉ hiện sản phẩm `ACTIVE` & `deleted_at IS NULL` | `GET /api/v1/products` | `catalog` (`products`, `product_variants`, `product_images`) |
| `UC004` | A – Guest | Xem chi tiết sản phẩm & chọn màu/size | Trả thông tin SP, danh sách `variants` (màu, `colorHex`, size, `price`, `compareAtPrice`, `stock`) và `images` theo màu; 404 nếu slug không tồn tại hoặc đang `HIDDEN` | `GET /api/v1/products/{slug}` | `catalog` (`products`, `product_variants`, `product_images`) |
| `UC005` | A – Guest | Quản lý giỏ hàng tạm phía Client | Guest chưa đăng nhập lưu `variantId` + `quantity` tại thiết bị; không tự tính giá làm nguồn sự thật; khi đăng nhập đồng bộ thêm vào giỏ server | *(Client state + sync via `POST /api/v1/cart/items`)* | `store-app` (local storage / MMKV) |
| `UC006` | A – Guest | Đặt hàng không cần đăng nhập (Guest Checkout) | Bắt buộc nhập `guestEmail`, `guestPhone`, địa chỉ; server tự tính lại giá từ `catalog`, kiểm `Idempotency-Key` (`409` nếu khác payload), trừ kho nguyên tử (`variant_id ASC`, `version + 1`), trả `Order` + `PaymentSession` (`COD` hoặc `SEPAY`); thỏa `chk_orders_identity` | `POST /api/v1/orders/guest` | `order`, `catalog`, `payment` (`orders`, `order_items`, `order_status_history`, `product_variants`, `payment_transactions`) |
| `UC007` | A – Guest | Tra cứu đơn hàng Guest | Bắt buộc khớp **cặp** `orderCode` + `contact` (`guestEmail` hoặc `guestPhone`); sai một trong hai trả `404` không lộ sự tồn tại; áp dụng rate limit theo IP | `POST /api/v1/orders/guest/lookup` | `order` (`orders`, `order_items`, `shipments`, `order_status_history`) |
| `UC008` | A – Guest | Đăng ký tài khoản (Firebase Email) & Đồng bộ | Đăng ký qua Firebase Auth SDK, gửi email xác thực; gọi `/api/v1/auth/sync` tạo bản ghi `users` mặc định `role = CUSTOMER`, `status = ACTIVE` | `POST /api/v1/auth/sync` | `identity` (`users`) |
| `UC009` | A – Guest | Đăng nhập (Email/Mật khẩu hoặc Google) & Gộp đơn Guest | Đăng nhập Firebase lấy JWT (hoặc `getIdToken(true)` sau khi verify email); gọi `/api/v1/auth/sync` kiểm `LOCKED` (`423`), và gộp toàn bộ đơn `user_id IS NULL AND guest_email = :email` khi `email_verified == true` | `POST /api/v1/auth/sync` | `identity`, `order.api` (`users`, `orders`) |
| `UC010` | A – Guest | Quên / Đặt lại mật khẩu | Thực hiện qua Firebase Auth `sendPasswordResetEmail`; không lưu mật khẩu hay token reset tại MySQL | *(Firebase Auth SDK)* | `store-app` + Firebase Auth |

---

### Nhóm B — Customer (`UC011`–`UC024`)
| Mã | Nhóm | Tên Use Case | Ràng buộc nghiệp vụ & Điểm cần kiểm tra | API (`openapi.yaml`) | Module / Bảng CSDL |
|---|---|---|---|---|---|
| `UC011` | B – Customer | Xem & cập nhật hồ sơ cá nhân | Lấy danh tính từ `Jwt.sub`; chỉ sửa `fullName`, `phone`; không cho phép tự sửa `role`, `status`, `email` | `GET /api/v1/me`<br>`PATCH /api/v1/me` | `identity` (`users`) |
| `UC012` | B – Customer | Quản lý sổ địa chỉ giao hàng | Xem, thêm, sửa, xóa địa chỉ của chính mình; `district` nullable; đặt `isDefault = true` phải reset các địa chỉ khác về `0` trong cùng transaction; truy cập địa chỉ người khác trả `404` | `GET /api/v1/me/addresses`<br>`POST /api/v1/me/addresses`<br>`PATCH /api/v1/me/addresses/{addressId}`<br>`DELETE /api/v1/me/addresses/{addressId}` | `identity` (`user_addresses`) |
| `UC013` | B – Customer | Xem giỏ hàng cá nhân | Server đọc `cart_items`, join lấy giá & tồn kho mới nhất từ `catalog.api` để tính `unitPrice`, `lineTotal`, `subtotal`; giỏ trống trả `200` với `items: []` | `GET /api/v1/cart` | `cart`, `catalog.api` (`carts`, `cart_items`, `product_variants`) |
| `UC014` | B – Customer | Thêm sản phẩm vào giỏ hàng | Kiểm tra biến thể tồn tại & `ACTIVE`; cộng dồn số lượng nếu đã có trong giỏ; vượt `stock` hiện tại trả `409 OUT_OF_STOCK`; số lượng `1..20` | `POST /api/v1/cart/items` | `cart`, `catalog.api` (`carts`, `cart_items`) |
| `UC015` | B – Customer | Cập nhật số lượng / Xóa item / Làm trống giỏ | Chỉ sửa/xóa dòng thuộc giỏ của mình (`404` nếu của người khác); kiểm tra tồn kho khi tăng số lượng | `PATCH /api/v1/cart/items/{itemId}`<br>`DELETE /api/v1/cart/items/{itemId}`<br>`DELETE /api/v1/cart` | `cart` (`carts`, `cart_items`) |
| `UC016` | B – Customer | Đặt hàng từ giỏ hàng (`placeOrder`) | Kiểm giỏ không rỗng (`409` nếu rỗng), chọn `addressId` (thuộc user) hoặc nhập địa chỉ mới; kiểm `Idempotency-Key`; trừ kho nguyên tử `variant_id ASC`; tạo `Order` + `OrderItem` + `OrderStatusHistory` + `PaymentTransaction`; xóa giỏ; phát `OrderPlacedEvent` | `POST /api/v1/orders` | `order`, `cart.api`, `catalog.api`, `identity.api`, `payment.api` |
| `UC017` | B – Customer | Thanh toán SePay Sandbox & Kiểm tra trạng thái | FE dùng `checkoutUrl` + `formFields` từ `PaymentSession` submit sang SePay Sandbox; sau khi quay về app/web, gọi polling/check trạng thái thanh toán của đơn thuộc quyền sở hữu | `GET /api/v1/payments/{orderCode}/status` | `payment`, `order.api` (`payment_transactions`, `orders`) |
| `UC018` | B – Customer | Thanh toán lại phiên SePay lỗi/hủy (`Retry`) | Chỉ hợp lệ cho đơn của chính mình, `paymentMethod = SEPAY`, `status = PENDING`, `paymentStatus = UNPAID` và `now < paymentExpiresAt`; không gia hạn `paymentExpiresAt`; tạo `PaymentTransaction` mới với `merchant_request_id` tăng dần | `POST /api/v1/orders/{orderCode}/payment/retry` | `order`, `payment.api` (`orders`, `payment_transactions`) |
| `UC019` | B – Customer | Xem danh sách đơn hàng của tôi | Phân trang, lọc theo `status`; chỉ trả các đơn có `user_id` của chính mình; sắp xếp mới nhất trước | `GET /api/v1/orders` | `order` (`orders`) |
| `UC020` | B – Customer | Xem chi tiết đơn hàng, vận đơn & lịch sử | Trả `Order` gồm `items`, `shipments` (mã vận đơn, hãng giao), `statusHistory`; đơn của người khác trả `404` | `GET /api/v1/orders/{orderCode}` | `order` (`orders`, `order_items`, `shipments`, `order_status_history`) |
| `UC021` | B – Customer | Khách hàng hủy đơn | Chỉ hợp lệ khi đơn thuộc user và ở `PENDING` hoặc `CONFIRMED`; sai trạng thái trả `409`; hoàn tồn kho nguyên tử trong cùng transaction; ghi `cancelled_by = CUSTOMER`, `order_status_history`; nếu đã `PAID` giữ `payment_status = PAID` để vào hàng đợi hoàn tiền | `POST /api/v1/orders/{orderCode}/cancel` | `order`, `catalog.api` (`orders`, `order_status_history`, `product_variants`) |
| `UC022` | B – Customer | Xem danh sách thông báo trong ứng dụng | Phân trang các thông báo của chính user (`is_read`, `reference_code`, `type`) | `GET /api/v1/notifications` | `notification` (`notifications`) |
| `UC023` | B – Customer | Đánh dấu thông báo đã đọc (1 hoặc tất cả) | Kiểm tra quyền sở hữu `notificationId` (`404` nếu của người khác); cập nhật `is_read = 1` | `PATCH /api/v1/notifications/{notificationId}/read`<br>`PATCH /api/v1/notifications/read-all` | `notification` (`notifications`) |
| `UC024` | B – Customer | Đăng xuất | Xóa token phía client (`firebase.auth().signOut()`, xóa `expo-secure-store` / memory state, reset cache TanStack Query) | *(Client Firebase SDK)* | `store-app` |

---

### Nhóm C1 — Staff: Quản trị Danh mục & Sản phẩm (`UC025`–`UC031`)
| Mã | Nhóm | Tên Use Case | Ràng buộc nghiệp vụ & Điểm cần kiểm tra | API (`openapi.yaml`) | Module / Bảng CSDL |
|---|---|---|---|---|---|
| `UC025` | C1 – Staff: Danh mục & SP | Xem toàn bộ danh mục (kể cả ẩn) | Yêu cầu `STAFF` hoặc `ADMIN` (`403` nếu `CUSTOMER`) | `GET /api/v1/admin/categories` | `admin`, `catalog.api` (`categories`) |
| `UC026` | C1 – Staff: Danh mục & SP | Tạo & cập nhật danh mục | Validate tên, slug không trùng (`409` nếu trùng), thứ tự hiển thị, trạng thái `ACTIVE`/`HIDDEN` | `POST /api/v1/admin/categories`<br>`PATCH /api/v1/admin/categories/{categoryId}` | `admin`, `catalog.api` (`categories`) |
| `UC027` | C1 – Staff: Danh mục & SP | Xem toàn bộ sản phẩm (kể cả `HIDDEN`) | Phân trang, hiển thị cả sản phẩm tạm ẩn (bỏ qua sản phẩm đã `deleted_at IS NOT NULL`) | `GET /api/v1/admin/products` | `admin`, `catalog.api` (`products`) |
| `UC028` | C1 – Staff: Danh mục & SP | Tạo & cập nhật sản phẩm | Validate `categoryId` tồn tại, `slug <= 190` ký tự và duy nhất (`409`), `editionCode`, `editLabel`, `basePrice >= 0` | `POST /api/v1/admin/products`<br>`PATCH /api/v1/admin/products/{productId}` | `admin`, `catalog.api` (`products`) |
| `UC029` | C1 – Staff: Danh mục & SP | Xóa mềm sản phẩm | Đặt `deleted_at = NOW()`, `status = HIDDEN` và đổi `slug` thành `<slug>__deleted_<id>` trong transaction để giữ toàn vẹn `order_items` cũ và tái sử dụng được slug | `DELETE /api/v1/admin/products/{productId}` | `admin`, `catalog.api` (`products`) |
| `UC030` | C1 – Staff: Danh mục & SP | Thêm & cập nhật biến thể màu/size/giá/tồn | Validate `sku` duy nhất (`409`), `(product_id, color_name, size)` duy nhất, `price >= 0`, `compareAtPrice == null || compareAtPrice >= price`, `stock >= 0`; tự tính lại `products.base_price = MIN(active variants.price)` | `POST /api/v1/admin/products/{productId}/variants`<br>`PATCH /api/v1/admin/variants/{variantId}` | `admin`, `catalog.api` (`product_variants`, `products`) |
| `UC031` | C1 – Staff: Danh mục & SP | Gắn URL ảnh sản phẩm (theo màu/ảnh chính) | Lưu URL từ object storage/CDN; nếu `isPrimary = true` phải reset `is_primary = 0` các ảnh khác cùng `product_id` trong transaction | `POST /api/v1/admin/products/{productId}/images` | `admin`, `catalog.api` (`product_images`) |

---

### Nhóm C2 — Staff: Quản lý Đơn hàng, Vận đơn & Hoàn tiền (`UC032`–`UC037`)
| Mã | Nhóm | Tên Use Case | Ràng buộc nghiệp vụ & Điểm cần kiểm tra | API (`openapi.yaml`) | Module / Bảng CSDL |
|---|---|---|---|---|---|
| `UC032` | C2 – Staff: Đơn & Vận đơn | Xem & lọc đơn toàn hệ thống (gồm hàng đợi hoàn tiền) | Lọc theo `status`, `paymentStatus`, phân trang; lọc hàng đợi hoàn tiền bằng `status=CANCELLED` (hoặc `REJECTED`/`DELIVERY_FAILED`) + `paymentStatus=PAID` | `GET /api/v1/admin/orders` | `admin`, `order.api` (`orders`) |
| `UC033` | C2 – Staff: Đơn & Vận đơn | Xác nhận hoặc Từ chối đơn hàng | `PENDING → CONFIRMED` hoặc `PENDING/CONFIRMED → REJECTED`; từ chối hoàn tồn kho nguyên tử trong transaction, ghi `cancelled_by = STAFF/ADMIN`, `order_status_history`, phát `OrderStatusChangedEvent` | `PATCH /api/v1/admin/orders/{orderCode}/status` | `admin`, `order.api`, `catalog.api` (`orders`, `order_status_history`) |
| `UC034` | C2 – Staff: Đơn & Vận đơn | Tạo vận đơn & bàn giao vận chuyển (`SHIPPING`) | Nhập `carrier`, `trackingCode` (`"" -> NULL`), `shippingFeeActual`, `codAmount`; hỗ trợ chuyển trạng thái đơn `CONFIRMED → SHIPPING` | `POST /api/v1/admin/orders/{orderCode}/shipments` | `admin`, `order.api` (`shipments`, `orders`) |
| `UC035` | C2 – Staff: Đơn & Vận đơn | Cập nhật vận đơn & đối soát thu hộ COD | Cập nhật `status` vận đơn (`IN_TRANSIT`, `DELIVERED`, `FAILED`, `RETURNED`), `trackingCode`, `codCollectedAt`, `codRemittedAt`; khi `codCollectedAt` được ghi trên đơn COD → cập nhật `PaymentTransaction -> SUCCEEDED` và `orders.payment_status -> PAID` | `PATCH /api/v1/admin/shipments/{shipmentId}` | `admin`, `order.api`, `payment.api` (`shipments`, `orders`, `payment_transactions`) |
| `UC036` | C2 – Staff: Đơn & Vận đơn | Hoàn tất giao (`COMPLETED`) hoặc Giao thất bại (`DELIVERY_FAILED`) | `SHIPPING → COMPLETED` (nếu COD tự chuyển `payment_status = PAID`); `SHIPPING → DELIVERY_FAILED` **chỉ hợp lệ khi `shipments.status = RETURNED`**, hoàn tồn kho theo cờ `restock` (mặc định `true`) | `PATCH /api/v1/admin/orders/{orderCode}/status` | `admin`, `order.api`, `catalog.api`, `payment.api` |
| `UC037` | C2 – Staff: Đơn & Vận đơn | Ghi nhận hoàn tiền thủ công (`Refund`) | Khóa dòng đơn (`SELECT ... FOR UPDATE`), kiểm tra `SUM(succeeded_refunds) + amount <= paid_amount` (`409` nếu vượt), lưu `payment_transactions (type = REFUND, related_transaction_id)`, cập nhật `orders.payment_status` thành `PARTIALLY_REFUNDED`/`REFUNDED`; không hoàn kho nếu đơn đã `COMPLETED` | `POST /api/v1/admin/orders/{orderCode}/refund` | `admin`, `order.api`, `payment.api` (`payment_transactions`, `orders`) |

---

### Nhóm C3 — Staff/Admin: Thống kê (`UC038`)
| Mã | Nhóm | Tên Use Case | Ràng buộc nghiệp vụ & Điểm cần kiểm tra | API (`openapi.yaml`) | Module / Bảng CSDL |
|---|---|---|---|---|---|
| `UC038` | C3 – Staff/Admin: Thống kê | Xem thống kê doanh thu, đơn hàng & top sản phẩm | Lọc theo khoảng thời gian `from`–`to` (UTC); tính `totalRevenue` (từ đơn đã thu tiền/hoàn tất, trừ khoản đã hoàn), `totalOrders`, `pendingOrders`, `completedOrders`, `topProducts`; truy vấn tổng hợp SQL không load toàn bộ entity (`EXPLAIN` kiểm tra index) | `GET /api/v1/admin/stats/overview` | `admin`, `order.api` (`orders`, `order_items`) |

---

### Nhóm D — Admin: Tài khoản & Phân quyền (`UC039`–`UC040`)
| Mã | Nhóm | Tên Use Case | Ràng buộc nghiệp vụ & Điểm cần kiểm tra | API (`openapi.yaml`) | Module / Bảng CSDL |
|---|---|---|---|---|---|
| `UC039` | D – Admin: Tài khoản | Xem danh sách tài khoản người dùng | Chỉ `ADMIN` (`403` nếu `STAFF`/`CUSTOMER`); lọc theo `role`, `status`, phân trang | `GET /api/v1/admin/users` | `admin`, `identity.api` (`users`) |
| `UC040` | D – Admin: Tài khoản | Đổi vai trò hoặc Khóa / Mở khóa tài khoản | Chỉ `ADMIN`; đổi `role` (`CUSTOMER`/`STAFF`/`ADMIN`) hoặc `status` (`ACTIVE`/`LOCKED`); tài khoản `LOCKED` bị chặn mọi API protected với `423 Locked`; không cho Admin tự khóa chính mình | `PATCH /api/v1/admin/users/{userId}` | `admin`, `identity.api` (`users`) |

---

### Nhóm E — Hệ thống tự động & Tích hợp (`UC041`–`UC046`)
| Mã | Nhóm | Tên Use Case | Ràng buộc nghiệp vụ & Điểm cần kiểm tra | API / Cơ chế | Module / Bảng CSDL |
|---|---|---|---|---|---|
| `UC041` | E – Hệ thống & Tích hợp | Xử lý IPN Webhook từ SePay Sandbox | Đọc raw body bytes, xác thực `X-SePay-Signature` (`HMAC-SHA256`) và `X-SePay-Timestamp` (≤ 5 phút); khóa đơn `SELECT ... FOR UPDATE`; chống trùng qua `uk_payment_provider_tx` + bắt `DuplicateKeyException`; xử lý `AMOUNT_MISMATCH` và webhook đến muộn trên đơn `CANCELLED`; phát `PaymentWebhookVerifiedEvent` đồng bộ cùng transaction; luôn trả `200 {"success": true}` khi hợp lệ/trùng | `POST /api/v1/payments/sepay/webhook` | `payment`, `order` (`payment_transactions`, `orders`) |
| `UC042` | E – Hệ thống & Tích hợp | Job tự động hủy đơn SePay quá hạn (Stock TTL) | `@Scheduled` quét `PENDING + SEPAY + UNPAID + payment_expires_at < NOW()` (UTC); khóa `SELECT ... FOR UPDATE`; chuyển `CANCELLED` (`cancelled_by = SYSTEM`), `PaymentTransaction -> EXPIRED`, ghi `order_status_history`, hoàn tồn kho nguyên tử | `@Scheduled` (nội bộ) | `order`, `catalog.api`, `payment.api` |
| `UC043` | E – Hệ thống & Tích hợp | Job tự động hủy đơn COD treo quá 48h | `@Scheduled` quét `PENDING + COD` tạo quá 48h chưa xác nhận; chuyển `CANCELLED` (`cancelled_by = SYSTEM`), hoàn tồn kho nguyên tử, ghi `order_status_history` | `@Scheduled` (nội bộ) | `order`, `catalog.api` |
| `UC044` | E – Hệ thống & Tích hợp | Tạo thông báo in-app từ Domain Events | `@TransactionalEventListener(AFTER_COMMIT)` + `@Async`; tạo `notifications` cho các sự kiện đơn & thanh toán; **bắt buộc** bỏ qua nếu `userId == null` (đơn Guest) | `OrderPlacedEvent`, `OrderStatusChangedEvent`, `PaymentSucceededEvent`, `PaymentFailedEvent` | `notification` (`notifications`) |
| `UC045` | E – Hệ thống & Tích hợp | Gửi email xác nhận đơn & trạng thái bất đồng bộ | `@Async` sau commit DB; áp dụng cho cả Member và Guest (`guestEmail`); lỗi SMTP chỉ log, tuyệt đối không làm hỏng/rollback đơn | `EmailNotificationChannel` (SMTP) | `notification` |
| `UC046` | E – Hệ thống & Tích hợp | Kiểm tra tình trạng dịch vụ (Health Check) | Endpoint công khai phục vụ Docker, CI/CD, UptimeRobot và cold-start monitoring; các endpoint Actuator khác được bảo vệ | `GET /actuator/health` | `shared` (Spring Boot Actuator) |

---

### Nhóm F — Backlog mở rộng sau MVP (`BL01`–`BL07`, làm khi vượt tiến độ)
| Mã | Nhóm | Hạng mục mở rộng | Mô tả & Điều kiện bổ sung | Tài liệu tham chiếu |
|---|---|---|---|---|
| `BL01` | F – Backlog mở rộng | Nhật ký biến động tồn kho (`stock_movements`) | Ghi `delta`, `stock_after`, `reason` cho mọi lần trừ/hoàn/nhập kho thủ công | [schema-backlog.md §2.1](../architecture/schema-backlog.md) |
| `BL02` | F – Backlog mở rộng | Khuyến mãi & Mã giảm giá (`coupons`, `order_coupons`) | Strategy tính giảm `%`/cố định, `chk_coupons_dates`, `used_count` nguyên tử, `per_user_limit` cho user & guest | [schema-backlog.md §2.2](../architecture/schema-backlog.md) |
| `BL03` | F – Backlog mở rộng | Giá vốn & Báo cáo lợi nhuận gộp | Thêm `cost_price`, `unit_cost_snapshot`, bổ sung `grossProfit` ở thống kê Admin | [schema-backlog.md §2.3](../architecture/schema-backlog.md) |
| `BL04` | F – Backlog mở rộng | Sinh mã đơn theo năm & Mã đơn vị hành chính | Bảng `order_sequences`, mã `province_code`/`ward_code` tích hợp API GHN/GHTK | [schema-backlog.md §2.4](../architecture/schema-backlog.md) |
| `BL05` | F – Backlog mở rộng | Đổi trả & Bảo hành sau giao (RMA) | Bảng `return_requests`, `return_items` với cờ `restock` nhập lại kho hoặc không | [schema-backlog.md §3](../architecture/schema-backlog.md) |
| `BL06` | F – Backlog mở rộng | Bộ sưu tập động, Chuẩn hóa màu, Cây danh mục | `collections`, `product_collections`, `product_colors`, `categories.parent_id` | [schema-backlog.md §3](../architecture/schema-backlog.md) |
| `BL07` | F – Backlog mở rộng | Đánh giá, Wishlist, Báo có hàng, Audit Admin | `reviews`, `wishlist`, `stock_notifications`, `admin_audit_logs`, Nghị định 13/2023/NĐ-CP | [schema-backlog.md §3](../architecture/schema-backlog.md) |

---

## 5. Hạng mục Hạ tầng kỹ thuật, Phi chức năng & CSDL (đồng bộ Excel Checklist)

### 5.1 Hạ tầng kỹ thuật & Kiểm thử (`IN01`–`IN18`)
1. `IN01`: Khởi tạo project Spring Boot (Java 21, Boot 4.x, `spring-boot-starter-webmvc`, Jackson 3, Maven Wrapper).
2. `IN02`: Cấu trúc 8 module Modular Monolith (`identity`, `catalog`, `cart`, `order`, `payment`, `notification`, `admin`, `shared`) đúng luật ranh giới `api/`.
3. `IN03`: Docker Compose local (MySQL 8+ UTF8MB4, timezone `+00:00`, backend Dockerfile `-XX:MaxRAMPercentage=70`).
4. `IN04`: Flyway migration `V1__init.sql` (14 bảng Gói A, table-level `CHECK`, FK, index) + `ddl-auto=validate` ở prod.
5. `IN05`: Dữ liệu mẫu dev (`V__seed_dev.sql` tách profile `dev`, không seed dữ liệu giả vào `prod`).
6. `IN06`: Spring Security Resource Server + Firebase JWT (Google JWKS, `iss`/`aud`, map `users` MySQL, `@EnableMethodSecurity`, `401`/`403`/`423`).
7. `IN07`: Cấu hình CORS allow-list từ env (`CORS_ORIGINS`, không `*` ở prod).
8. `IN08`: Xử lý lỗi tập trung `@RestControllerAdvice` chuẩn `ProblemDetail` RFC 9457 (`status`, `title`, `detail` tiếng Việt, `code`, `field`).
9. `IN09`: OpenAPI / Swagger UI (springdoc khớp `openapi.yaml`) + `/actuator/health` & Micrometer metrics.
10. `IN10`: Cấu hình Domain Events (`@EnableAsync` executor riêng ở `@Configuration` tách biệt `@SpringBootApplication`) + SMTP Email async.
11. `IN11`: Tích hợp SePay Sandbox (HMAC-SHA256 Checkout Form + IPN Webhook raw-body + `@Scheduled` hủy đơn quá hạn).
12. `IN12`: Khung Expo Router universal (`store-app/`): TypeScript strict, theme từ landing, `apiClient`, TanStack Query, Firebase Auth SDK, `expo-secure-store`.
13. `IN13`: Unit Test BE tầng Service (Mockito thuần: đặt đơn, hủy, hết hàng, quyền sở hữu, SePay signature, refund cap; coverage ≥ 70% JaCoCo).
14. `IN14`: Slice & Integration Test BE (`@WebMvcTest` + `SecurityConfig` + JWT giả, `@DataJpaTest` / Testcontainers MySQL cho race condition & transaction).
15. `IN15`: Test FE (Jest + React Native Testing Library) & E2E luồng mua hàng (Playwright web).
16. `IN16`: GitHub Actions CI/CD (`push/PR` → `./mvnw verify` + FE type-check/test → build Docker → deploy).
17. `IN17`: Deploy thật Free-tier (FE trên Vercel, BE Docker trên Render/Railway, MySQL managed, App EAS Build APK / Expo Go).
18. `IN18`: Đo đạc số liệu thực tế sau deploy vào `docs/metrics/` (k6 10/50/100 VU, Lighthouse, UptimeRobot ≥ 7 ngày, cold start, JVM startup, JaCoCo).

### 5.2 Yêu cầu Phi chức năng (`NF01`–`NF10`)
- `NF01`: Hiệu năng API danh sách/chi tiết sản phẩm (k6 p95 < 500ms ở tải vừa; không lỗi N+1, có `EXPLAIN`).
- `NF02`: Hiệu năng Web Store (Lighthouse Performance/LCP/CLS đạt chuẩn trên mobile & desktop; ảnh tối ưu, zero-CLS).
- `NF03`: Độ tin cậy & Uptime (UptimeRobot ≥ 7 ngày, ghi nhận rõ cold start free-tier và thời gian khởi động JVM).
- `NF04`: Toàn vẹn giao dịch & Chống bán vượt tồn (Atomic stock update + `version + 1`, `variant_id ASC` chống deadlock, `Idempotency-Key`, TTL hết hạn).
- `NF05`: Bảo mật xác thực & Phân quyền (Firebase RS256, `email_verified` trước khi gộp guest, deny-by-default, `401/403/423`, không lộ PII/secret trong log).
- `NF06`: Bảo mật thanh toán Webhook (Raw-body HMAC-SHA256, so sánh hằng thời gian, timestamp ≤ 5 phút, `uk_payment_provider_tx`, `SUM(REFUND) <= PAID`).
- `NF07`: Bảo toàn hợp đồng dữ liệu & Xử lý lỗi (`ProblemDetail` tiếng Việt, `BigDecimal`/`DECIMAL(12,0)`, UTC nhất quán, phân biệt lỗi vs rỗng).
- `NF08`: Tính khả dụng & Accessibility (UI tiếng Việt bám design system landing, tap target ≥ 44px, label đầy đủ, không AI slop/dữ liệu giả).
- `NF09`: Tính năng Di động nâng cao (chọn ≥ 3: Google Sign-In, Deep Link, Push Notification / Local Notification, Offline cache, Thanh toán SePay WebView).
- `NF10`: Khả năng bảo trì & Chất lượng mã nguồn (Modular Monolith DAG 8 module, 8 Design Pattern, `./mvnw verify` & `ponytail-review` xanh).

### 5.3 Cơ sở dữ liệu (14 bảng Gói A)
1. `users` (`identity`) · 2. `user_addresses` (`identity`) · 3. `categories` (`catalog`) · 4. `products` (`catalog`) · 5. `product_variants` (`catalog`) · 6. `product_images` (`catalog`) · 7. `carts` (`cart`) · 8. `cart_items` (`cart`) · 9. `orders` (`order`) · 10. `order_items` (`order`) · 11. `order_status_history` (`order`) · 12. `shipments` (`order`) · 13. `payment_transactions` (`payment`) · 14. `notifications` (`notification`).
