# ADR-0003: Thanh toán theo PaymentStrategy — COD và SePay Payment Gateway Sandbox

- **Trạng thái:** Đã chốt (2026-12-13)
- **Liên quan:** `BE-DB-RULES.md` §3.3, §5.8, §6.3; `developer.sepay.vn/vi/cong-thanh-toan/sandbox`

## Bối cảnh
Store cần hỗ trợ thanh toán khi nhận hàng (`COD`) cho luồng cơ bản và mô phỏng cổng thanh toán trực tuyến thực tế (QR/chuyển khoản/thẻ nội địa) phục vụ demo và chấm điểm, không dùng giả lập cứng trong DB.

## Quyết định
Áp dụng **Strategy + Factory** trong module `payment` (`PaymentStrategy`, `PaymentStrategyFactory`) cho 2 phương thức:
1. **`COD` (`CodPaymentStrategy`):** Khởi tạo `PaymentTransaction` ở trạng thái `PENDING`, `requiresRedirect = false`. Khi `shipments.cod_collected_at` được ghi hoặc đơn `COD` chuyển sang `COMPLETED`, cập nhật `PaymentTransaction -> SUCCEEDED` và `orders.payment_status -> PAID`. Có job `@Scheduled` tự hủy đơn `COD` ở trạng thái `PENDING` quá hạn (mặc định 48 giờ) để tránh giữ kho ảo.
2. **`SEPAY` (`SePayPaymentStrategy` — Sandbox):**
   - Khởi tạo thanh toán đặt `orders.payment_expires_at` (TTL 15–30 phút) và sinh `merchant_request_id` duy nhất (`<orderCode>-1`, `-2`...) cho `order_invoice_number` để hỗ trợ thanh toán lại (`POST /api/v1/orders/{orderCode}/payment/retry`) trong hạn; trả về `checkoutUrl = https://pay-sandbox.sepay.vn/v1/checkout/init` kèm `formFields` đã ký `HMAC-SHA256` bằng `SEPAY_SECRET_KEY`.
   - Job `@Scheduled` định kỳ khóa dòng đơn (`SELECT ... FOR UPDATE`), hủy đơn `SEPAY` quá hạn chưa thanh toán (`CANCELLED`, `cancelled_by = SYSTEM`), đặt transaction sang `EXPIRED` và hoàn tồn kho nguyên tử.
   - Nhận kết quả qua IPN Webhook `POST /api/v1/payments/sepay/webhook`:
     - Đọc **raw request body bytes** (không parse rồi serialize lại), xác thực `X-SePay-Signature` (`sha256=<hex>`) từ `X-SePay-Timestamp + "." + rawBody` bằng `MessageDigest.isEqual`, từ chối nếu timestamp lệch quá 5 phút.
     - Khóa dòng đơn (`SELECT ... FOR UPDATE`) chống race với job hết hạn; đảm bảo **idempotency** bằng `UNIQUE (provider, provider_transaction_id)` và bắt `DuplicateKeyException`.
     - Đối soát số tiền: nếu lệch `orders.total_amount`, lưu trạng thái `AMOUNT_MISMATCH` cho `STAFF`/`ADMIN` xử lý; nếu webhook đến muộn sau khi đơn đã `CANCELLED` quá hạn, vẫn lưu `SUCCEEDED` và cập nhật `orders.payment_status = PAID` (không đụng tồn kho) để đưa vào hàng đợi hoàn tiền.
     - Khi hợp lệ trên đơn `PENDING`: phát `PaymentWebhookVerifiedEvent` đồng bộ trong cùng transaction để `order` cập nhật `payment_status = PAID`, rồi trả HTTP `200` `{"success": true}`.
3. **Hàng đợi & Hoàn tiền thủ công (`REFUND`):** Hàng đợi hoàn tiền lọc từ `orders` có `status IN ('CANCELLED','REJECTED','DELIVERY_FAILED') AND payment_status IN ('PAID','PARTIALLY_REFUNDED')`. Endpoint hoàn tiền chỉ ghi nhận sổ sách (không tự động chuyển khoản); khóa dòng đơn và kiểm tra `SUM(succeeded_refunds) + amount <= paid_amount`, lưu `payment_transactions (type = REFUND, related_transaction_id)` và cập nhật `orders.payment_status` sang `PARTIALLY_REFUNDED` hoặc `REFUNDED`.

## Phương án thay thế đã cân nhắc
- **Chỉ làm COD:** Thiếu tính năng cổng thanh toán trực tuyến và webhook bất đồng bộ.
- **VNPay / MoMo Sandbox:** Yêu cầu thủ tục đăng ký merchant sandbox lâu hơn và phức tạp hơn so với SePay Sandbox.

## Hệ quả
- **Tích cực:** Tích hợp được luồng thanh toán online thật (redirect + IPN webhook có xác thực chữ ký HMAC-SHA256 và idempotency) trong môi trường Sandbox miễn phí; dễ thêm VNPay/MoMo về sau bằng cách thêm một `PaymentStrategy` mới.
- **Đánh đổi:** Khi test IPN từ SePay Sandbox về local cần tunnel (hoặc test trực tiếp trên môi trường BE đã deploy); mọi biến `SEPAY_MERCHANT_ID`, `SEPAY_SECRET_KEY` phải quản lý qua biến môi trường.
