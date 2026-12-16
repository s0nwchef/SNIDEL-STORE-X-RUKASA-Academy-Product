# Schema Backlog — Các bảng & tính năng để dành mở rộng sau MVP (Gói A)

> Tài liệu ghi nhận các hạng mục từ các bản review DB chưa đưa vào **Gói A (14 bảng)** để giữ gọn phạm vi đồ án, sẵn sàng bổ sung bằng Flyway migration (`V2__...`, `V3__...`) nếu hoàn thành trước thời hạn hoặc phát triển lên bản kinh doanh thực tế.

---

## 1. Giới hạn đã chấp nhận ở bản MVP (Gói A — 14 bảng)
- **Chưa có `stock_movements`:** Tồn kho hiện tại lưu ở `product_variants.stock` (trừ/hoàn nguyên tử kèm `@Version`); chưa có sổ cái lịch sử từng lần xuất/nhập kho thủ công.
- **Chưa có `admin_audit_logs`:** Đã có `order_status_history` truy vết đơn hàng, nhưng chưa có bảng log riêng khi admin sửa giá, sửa tồn kho hoặc đổi role/khóa user.
- **Chưa có luồng Đổi trả (RMA) sau `COMPLETED`:** Đơn giao thành công là trạng thái kết thúc; hoàn tiền trên đơn `COMPLETED` chỉ ghi nhận dòng tiền, không nhập lại kho.
- **Hoàn tiền thủ công (`manual record`):** `POST /api/v1/admin/orders/{orderCode}/refund` chỉ ghi nhận nhân viên đã hoàn tiền ngoài hệ thống, chưa tích hợp API tự động chuyển tiền ngân hàng.

---

## 2. Nhóm ưu tiên kế tiếp (Nếu hoàn thành MVP trước thời hạn)

### 2.1 Nhật ký biến động tồn kho (`stock_movements`)
- **Mục đích:** Truy vết mọi thay đổi tồn kho (đặt hàng, hủy/hoàn đơn, nhập hàng mới, điều chỉnh kiểm kê) và đối soát số dư tức thì qua `stock_after` không cần `SUM(delta)`.
- **DDL dự kiến:**
  ```sql
  CREATE TABLE stock_movements (
      id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      variant_id  BIGINT UNSIGNED NOT NULL,
      delta       INT NOT NULL, -- âm = xuất, dương = nhập
      stock_after INT UNSIGNED NOT NULL, -- tồn kho ngay sau biến động
      reason      VARCHAR(30) NOT NULL, -- ORDER_PLACED, ORDER_CANCELLED, RETURN_RESTOCK, MANUAL_ADJUST, INITIAL
      ref_type    VARCHAR(20) NULL, -- ORDER, RETURN, ADJUSTMENT
      ref_id      BIGINT UNSIGNED NULL,
      note        VARCHAR(255) NULL,
      created_by  BIGINT UNSIGNED NULL,
      created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_stock_mov_variant_created (variant_id, created_at),
      KEY idx_stock_mov_ref (ref_type, ref_id),
      CONSTRAINT fk_stock_mov_variant FOREIGN KEY (variant_id) REFERENCES product_variants(id),
      CONSTRAINT fk_stock_mov_user FOREIGN KEY (created_by) REFERENCES users(id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  ```
- **Tác động BE/API:** Ghi thêm bản ghi `stock_movements` trong mọi hàm `decreaseStock`/`increaseStock` của `catalog`; thêm endpoint `GET /api/v1/admin/variants/{variantId}/stock-movements`.

### 2.2 Khuyến mãi & Mã giảm giá (`coupons`, `order_coupons`)
- **Mục đích:** Cung cấp nguồn dữ liệu gốc cho cột `orders.discount_amount`, kiểm soát điều kiện đơn tối thiểu, hạn sử dụng, tổng lượt dùng và lượt/user (đồng thời thể hiện thêm `Strategy` tính giảm giá).
- **DDL dự kiến:**
  ```sql
  CREATE TABLE coupons (
      id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      code             VARCHAR(40) NOT NULL UNIQUE,
      discount_type    VARCHAR(10) NOT NULL, -- PERCENT, FIXED
      discount_value   DECIMAL(12,0) NOT NULL CHECK (discount_value >= 0),
      max_discount     DECIMAL(12,0) NULL,
      min_order_amount DECIMAL(12,0) NOT NULL DEFAULT 0,
      usage_limit      INT UNSIGNED NULL,
      used_count       INT UNSIGNED NOT NULL DEFAULT 0,
      per_user_limit   INT UNSIGNED NOT NULL DEFAULT 1,
      starts_at        DATETIME NOT NULL,
      ends_at          DATETIME NOT NULL,
      status           VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
      created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT chk_coupons_dates CHECK (ends_at > starts_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CREATE TABLE order_coupons (
      id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      order_id        BIGINT UNSIGNED NOT NULL,
      coupon_id       BIGINT UNSIGNED NOT NULL,
      code_snapshot   VARCHAR(40) NOT NULL,
      discount_amount DECIMAL(12,0) NOT NULL CHECK (discount_amount >= 0),
      UNIQUE KEY uk_order_coupons (order_id, coupon_id),
      CONSTRAINT fk_oc_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      CONSTRAINT fk_oc_coupon FOREIGN KEY (coupon_id) REFERENCES coupons(id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  ```
- **Lưu ý concurrency & guest:**
  - Tăng lượt dùng bằng câu nguyên tử `UPDATE coupons SET used_count = used_count + 1 WHERE id = :id AND (usage_limit IS NULL OR used_count < usage_limit)`.
  - Kiểm tra `per_user_limit` trên cả `orders.user_id` lẫn `orders.guest_email` đối với khách đặt không cần đăng nhập.
- **Tác động BE/API:** Thêm `couponCode` tùy chọn vào `PlaceOrderRequest`, `PlaceGuestOrderRequest`; thêm `POST /api/v1/coupons/validate` và CRUD `/api/v1/admin/coupons`.

### 2.3 Giá vốn & Báo cáo Lãi/Lỗ (`cost_price`, `unit_cost_snapshot`)
- **Mục đích:** Module `admin` thống kê lợi nhuận gộp (`Doanh thu - Giá vốn`), không chỉ doanh thu thô.
- **DDL dự kiến:**
  - `ALTER TABLE product_variants ADD COLUMN cost_price DECIMAL(12,0) NULL AFTER compare_at_price;`
  - `ALTER TABLE order_items ADD COLUMN unit_cost_snapshot DECIMAL(12,0) NULL AFTER unit_price;`
- **Tác động BE/API:** Cập nhật `AdminStatsOverview` bổ sung `grossProfit`.

### 2.4 Bảng sequence sinh `order_code` theo năm (`order_sequences`) & Mã đơn vị hành chính
- **`order_sequences`:** Nếu muốn đánh số tuần tự chuẩn theo từng năm (`SO-2026-000001`), thêm bảng:
  ```sql
  CREATE TABLE order_sequences (
      year_value SMALLINT UNSIGNED NOT NULL PRIMARY KEY,
      last_value INT UNSIGNED NOT NULL DEFAULT 0
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  ```
- **Mã đơn vị hành chính (`province_code`, `ward_code`):** Bổ sung vào `user_addresses` và `orders` khi tích hợp API tạo vận đơn tự động của GHN/GHTK/Viettel Post.

---

## 3. Nhóm mở rộng thực tế ngành thời trang (Production Phase)

| Hạng mục | Mô tả & Bảng/Cột dự kiến | Lý do hoãn sau MVP |
|---|---|---|
| **Đổi trả & Bảo hành (RMA)** | Bảng `return_requests` (`REQUESTED`, `APPROVED`, `REJECTED`, `RECEIVED`, `REFUNDED`, `CLOSED`) + `return_items` (cờ `restock` nhập lại kho hay hàng lỗi không nhập kho bán). | Đòi hỏi thêm luồng duyệt, ảnh bằng chứng và đối soát hoàn một phần phức tạp. |
| **Bộ sưu tập động (`N-N`)** | Bảng `collections` + `product_collections` thay cho cột cứng `edition_code` / `edit_label` trên `products`. | MVP bán cố định 2 capsule `1023` & `1201` đồng bộ với landing SNIDEL × ASA & RUKA. |
| **Chuẩn hóa màu sắc sản phẩm** | Bảng `product_colors` (hoặc khóa tham chiếu màu) để `product_images` và `product_variants` không bị lệch khi admin đổi tên màu. | MVP giữ quy ước admin nhập nhất quán `color_name`; dễ migrate chuẩn hóa sau. |
| **Cây danh mục & Thuộc tính thời trang** | `categories.parent_id`, chất liệu vải, hướng dẫn giặt, bảng size, `product_variants.deleted_at`. | MVP danh mục phẳng 1 cấp, mô tả đặt trong `products.description` / `styling_note`. |
| **Tính năng tăng tương tác khách** | Đánh giá sản phẩm (`reviews` kèm chiều cao/cân nặng/size đã mặc), `wishlist`, đăng ký báo có hàng lại (`stock_notifications`), giỏ hàng guest lưu server. | Không thuộc luồng mua hàng cốt lõi MVP. |
| **Vận hành & Pháp lý nâng cao** | Hóa đơn điện tử (MST, tên công ty), xóa/ẩn danh tài khoản theo Nghị định 13/2023/NĐ-CP, `admin_audit_logs` (sửa giá/tồn/role), giới hạn số lượng mua mỗi người cho drop limited, bán đa kho (omnichannel). | Chỉ cần khi vận hành thương mại quy mô lớn. |

---

## 4. Known gaps vận hành (ghi nhận có chủ đích ở MVP)

- **Rate limiting / chống abuse:** Backend chưa có tầng giới hạn tần suất (đăng nhập, tra cứu đơn guest, webhook, tạo đơn). Railway không có edge rate limit mặc định và app đang chạy 1 replica nên chưa thêm Bucket4j in-memory. Khi có nhiều replica hoặc traffic công khai tăng, thêm rate limit ở edge/reverse proxy hoặc Bucket4j + Redis (không thêm bảng DB cho việc này).
- **Khóa scheduled job khi đa replica:** `OrderExpirationScheduler` dựa trên transaction khóa dòng (`FOR UPDATE` + cập nhật có điều kiện) nên ổn với 1 replica. Khi triển khai `replicas >= 2`, bổ sung ShedLock (tránh phải thêm bảng thứ 15 ở MVP).
