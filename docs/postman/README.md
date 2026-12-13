# Hướng dẫn test API bằng Postman — SNIDEL × ASA & RUKA Store

Thư mục này chứa bộ **Postman Collection v2.1** và **Environment** đồng bộ trực tiếp với [openapi.yaml](../../openapi.yaml) và các DTO đã triển khai trong `backend/`.

## 1. Danh sách file
- `snidel-store-local.postman_environment.json` — Environment **SNIDEL Store — Local Dev** (`baseUrl = http://localhost:8080`, lưu tự động `firebaseIdToken`, `addressId`, `variantId`, `cartItemId`, `orderCode`, v.v.).
- `snidel-store-ready-slices-1-to-3.postman_collection.json` — Bộ gọn **17 requests** chỉ gồm những endpoint đã chạy thật ở **Slice 1 → Slice 3** (dùng file này để test ngay không bị 404).
- `snidel-store-all-apis.postman_collection.json` — Bộ đầy đủ **52 requests** phủ toàn bộ **46 operations / 37 paths** trong `openapi.yaml` (các module Slice 4–6 được gắn nhãn `[COMING SOON — Slice X]`).

## 2. Import vào Postman
1. Mở **Postman** (hoặc **Postman Studio**).
2. Chọn **Import** → kéo/chọn:
   - `snidel-store-local.postman_environment.json`
   - `snidel-store-ready-slices-1-to-3.postman_collection.json` (và/hoặc `snidel-store-all-apis.postman_collection.json`).
3. Ở góc trên bên phải Postman, chọn active environment là **`SNIDEL Store — Local Dev`**.

## 3. Khởi động Backend ở Local (Windows PowerShell)
Đảm bảo service `MySQL84` đang chạy trên port `3306` với database `snidel_store`, sau đó chạy:

```powershell
cd d:\Study\Project\backend
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21'
$env:DB_PASSWORD = 'sapassword'
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```

*(Hoặc nếu dùng IntelliJ / `.env`: copy `backend/.env.example` → `backend/.env` và điền `DB_PASSWORD=sapassword`.)*

Khi server khởi động xong (`Started StoreApplication`), Flyway tự áp `V1__init.sql` và `V2__seed_dev_catalog.sql`.

## 4. Lấy `firebaseWebApiKey` (chỉ cần 1 lần)
- Mở terminal tại `d:\Study\Project` và chạy:
  ```powershell
  npx -y firebase-tools@latest apps:sdkconfig WEB --project snidel-asa-ruka-store-f5174
  ```
- Copy giá trị `apiKey` và dán vào biến **`firebaseWebApiKey`** (Current Value) trong Environment **`SNIDEL Store — Local Dev`** của Postman.
- *(Không commit `firebaseWebApiKey` hoặc token thật lên Git.)*

## 5. Thứ tự test chuẩn
1. **Nhóm Public (chạy được ngay không cần token):**
   - `01. Health` → `GET /actuator/health` → `200 UP`.
   - `03. Public Catalog` → `GET /api/v1/categories`, `GET /api/v1/products`, `GET /api/v1/products/{{productSlug}}` (script tự lưu `variantId` từ `V2__seed_dev_catalog.sql`), và `GET /api/v1/products/does-not-exist` (`404 ProblemDetail`).
2. **Lấy Firebase JWT thật:**
   - Lần đầu: chạy `00.1 Firebase Sign Up` (tạo user `customer.test@snidel-store.vn` trên Firebase Auth).
   - Các lần sau: chạy `00.2 Firebase Sign In With Password` (hoặc `00.3 Firebase Refresh ID Token`).
   - Script trong tab **Tests** sẽ tự động lưu `firebaseIdToken` & `firebaseRefreshToken` vào Environment.
3. **Nhóm Identity & Addresses (yêu cầu Bearer Token):**
   - Chạy `POST /api/v1/auth/sync` trước để đồng bộ user từ Firebase vào bảng `users` của MySQL (và kích hoạt `GuestOrderMergeListener`).
   - Sau đó test lần lượt: `GET /api/v1/me`, `PATCH /api/v1/me`, `POST /api/v1/me/addresses` (tự lưu `addressId`), `GET /api/v1/me/addresses`, `PATCH /api/v1/me/addresses/{{addressId}}`, `DELETE /api/v1/me/addresses/{{addressId}}`, và negative test `GET /api/v1/me [401 No Token]`.
4. **Nhóm `[COMING SOON]` (Slice 4 → Slice 6):**
   - Các folder `04. Cart`, `05. Orders`, `06. Payments`, `07. Notifications`, `08. Admin` sẽ hoạt động lần lượt khi từng slice được implement.
   - Riêng request `POST /api/v1/payments/sepay/webhook` đã gắn sẵn **Pre-request Script** tự tính `X-SePay-Timestamp` và `X-SePay-Signature` (`sha256=...`) từ biến `sepaySecretKey`.
