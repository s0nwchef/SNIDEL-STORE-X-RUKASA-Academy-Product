# ADR-0002: Xác thực bằng Firebase Auth kết hợp đồng bộ bảng `users` trong MySQL (Cách B)

- **Trạng thái:** Đã chốt (2026-12-13)
- **Liên quan:** `BE-DB-RULES.md` §5.8, §6.1, §10.2

## Bối cảnh
Hệ thống cần hỗ trợ đăng nhập bằng Email/Mật khẩu và Google cho cả Web và App (Expo), kèm phân quyền nội bộ (`CUSTOMER`, `STAFF`, `ADMIN`), khóa tài khoản mềm (`LOCKED`) và gộp đơn hàng guest checkout theo email. Xây dựng toàn bộ hạ tầng quản lý mật khẩu, reset password, OAuth Google và rate-limit từ đầu tốn nhiều công sức.

## Quyết định
Chọn **Cách B — Firebase Auth làm Identity Provider (IdP) + Spring Security OAuth2 Resource Server + MySQL `users`**:
1. Client (Expo Web & Mobile) xác thực trực tiếp với Firebase Auth SDK để lấy `Firebase ID Token` (JWT RS256).
2. Backend cấu hình Spring Security stateless Resource Server xác thực Firebase JWT thông qua Google JWKS công khai (`iss = https://securetoken.google.com/<FIREBASE_PROJECT_ID>`, `aud = <FIREBASE_PROJECT_ID>`), không lưu session hay mật khẩu người dùng ở DB nội bộ.
3. Sau khi đăng nhập (và sau khi xác thực email — FE gọi `getIdToken(true)` để làm mới token), client gọi `POST /api/v1/auth/sync` (kèm Bearer token) để BE upsert bản ghi vào bảng `users` theo `firebase_uid`, kiểm tra trạng thái `ACTIVE`/`LOCKED`, và gán quyền từ DB (`CUSTOMER`/`STAFF`/`ADMIN`). Bước gộp đơn guest (`user_id IS NULL AND guest_email = :email`) chạy ở **mỗi lần `/auth/sync`** khi claim `email_verified == true` trong Firebase JWT và email đã chuẩn hóa chữ thường, không chỉ chạy ở lần tạo tài khoản đầu tiên.
4. Mọi endpoint protected đều trích danh tính từ `Jwt` (`sub` → `users.firebase_uid`), không nhận `userId`/`role` từ client. Khách đặt không cần đăng nhập tra cứu đơn qua `POST /api/v1/orders/guest/lookup` phải cung cấp cặp `orderCode` + `email/phone` khớp nhau.

## Phương án thay thế đã cân nhắc
- **Cách A (Tự cấp JWT + BCrypt + RevokedToken trong Spring Boot):** Kiểm soát hoàn toàn nhưng phải tự vận hành luồng quên mật khẩu, xác thực email, Google OAuth token exchange trên cả web và mobile.

## Hệ quả
- **Tích cực:** Rút ngắn thời gian làm Auth/Google Login trên cả Expo web và native; giảm bề mặt rủi ro lưu mật khẩu và secret ký JWT nội bộ.
- **Đánh đổi:** Phụ thuộc kết nối mạng tới Google JWKS khi key xoay vòng (Spring Security tự cache JWK Set). Phân quyền (`role`) và khóa tài khoản (`status = LOCKED`) vẫn nằm ở MySQL nên BE phải ánh xạ `firebase_uid` sang bản ghi `users` trong mỗi request có xác thực (hoặc cache ngắn nếu cần tối ưu sau khi đo metrics).
