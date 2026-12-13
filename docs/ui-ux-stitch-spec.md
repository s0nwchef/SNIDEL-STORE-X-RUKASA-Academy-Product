# UI/UX Design Spec (Stitch) — SNIDEL × ASA & RUKA Store

> **Mục tiêu:** Thiết kế toàn bộ giao diện Mobile App (`store-app/`) trên **Google Stitch** đồng bộ hoàn toàn với chủ đề **Light Editorial Minimalism ("Street × Formal")**, bảng màu và typography của landing page [snidel-asa-ruka.vercel.app](https://snidel-asa-ruka.vercel.app/), bám sát 24 Use Case khách hàng (`UC001`–`UC024`) và tính năng Di động nâng cao (`NF09` + AI Virtual Try-On ở Slice 7).

---

## 1. Thông tin Stitch Project & Design System

| Hạng mục | Giá trị |
|---|---|
| **Stitch Project Name** | `SNIDEL × ASA & RUKA — Mobile Store App (UI/UX)` |
| **Project ID** | `15208835719869565090` (`projects/15208835719869565090`) |
| **Design System ID** | `assets/64e237dd95a74799bd79fa02fb82e4ce` |
| **Device Type / Model** | `MOBILE` · `GEMINI_3_8_FLASH` |
| **Color Mode** | `LIGHT` |
| **Ngôn ngữ hiển thị** | 100% tiếng Việt |

### Bảng màu & Typography đồng bộ từ Landing
- **Nền & Bề mặt:** Ivory `#FAF7F2` (`#fcf9f4`), Cream `#F3EDE4` (`#ebe8e3`), Beige `#EAE1D5` (`#ece1d3`), Hairline Border Greige `#D4C9BC`
- **Chữ & Tương phản:** Charcoal `#1F1B1A` (primary ink), Mocha `#7A6658` / `#6E5B4D` (secondary ink)
- **Pastel Edition Accents:** Blush `#EBC8CF` (`ASA_EDIT` / countdown), Lavender `#DDD4EC` (`RUKA_EDIT` / AI tag), Sky `#CBDCE8` (`DUO_EDIT` / trạng thái giao), Mint `#CDE0D5` (free-ship / mặc định)
- **Trạng thái:** Error `#9F2D37` / `#BA1A1A`, Success `#2D6A4F`
- **Font chữ:** `Cormorant Garamond` (Display / Tên sản phẩm / Tiêu đề) + `Plus Jakarta Sans` (UI / Giá VND / Form / Nút)
- **Quy chuẩn UX:** Không dark mode, không gradient neon, không emoji thay icon, khung ảnh sản phẩm tỉ lệ `3:4`, nút pill `#1F1B1A` (tap target `>= 44px`), nhãn form đặt phía trên input.

---

## 2. Danh sách 20 Màn hình UI/UX trên Stitch

| # | Màn hình | Stitch Screen ID | Use Case | Screenshot Preview |
|---|---|---|---|---|
| 1 | **Cửa hàng (Store Home)** | `f9d6e39ed8704aa98ffb7eb264b5b885` | `UC001`, `UC002` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/a635ca51444d401cb55a64ff2fa6d0ca:download) |
| 2 | **Tìm kiếm & Bộ lọc** | `f0097ff4a0a74ceab59e03cd88c92e19` | `UC003` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/7237a2107545446c9d8ae01064018a30:download) |
| 3 | **Chi tiết sản phẩm** | `bf02f4c548904fde9952abf90ff91e3a` | `UC004` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/23284fb34db54f4185e35b6c41cc705c:download) |
| 4 | **Giỏ hàng** | `355b6823f29c4763a4e7987b36944ce7` | `UC005`, `UC013`–`UC015` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/ddf99d931dd84bf0a4abe4c8e4ee6ad2:download) |
| 5 | **Thanh toán (Checkout)** | `e7a7f25083c64c63a40c6c1b9b2b1214` | `UC006`, `UC016` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/07873c3f24284ffb9dd2724ed0423145:download) |
| 6 | **Thanh toán SePay & Trạng thái** | `edd4f560133a43b78cd29292102489c0` | `UC017`, `UC018`, `NF09` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/8441126b003840e48385e1e81fe4e20d:download) |
| 7 | **Đơn hàng của tôi & Theo dõi đơn** | `e0b7f0fb41b144258d7080d4c4f819a9` | `UC007`, `UC019`–`UC021` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/7f52ed2b867c40a28b46e1a236a4a01b:download) |
| 8 | **Đăng nhập & Đăng ký** | `ca9fc657de9f4b6a8b51a13fe855815e` | `UC008`–`UC010`, `NF09` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/3958f00a533740e098ee3db4b2fe23e0:download) |
| 9 | **Hồ sơ, Địa chỉ & Thông báo** | `269e635f2b5c49b58f870fa0ca37e1e0` | `UC011`, `UC012`, `UC022`–`UC024`, `NF09` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/dd4171def04a47169967c54cef10e6a7:download) |
| 10 | **Phòng thử đồ AI (Virtual Try-On)** | `9ff6b6414e2041f480689d65eff53b6e` | `Slice 7` *(sau core)* | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/f805f9e114ae49648de9b83e8c0ded08:download) |
| 11 | **Chào mừng (Onboarding)** | `672c7b9cfb8e4bf6b525712b8c538fdc` | Khởi động app & chuyển hướng | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/5852782c3f1c469793ee9a631ceb017d:download) |
| 12 | **Bộ lọc & Sắp xếp (Filter Sheet)** | `8874a6c88a3c4660a0cdf680ea76f646` | `UC003` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/36d16ecf815e42b5927f3a3ab659f6a7:download) |
| 13 | **Đặt hàng nhanh (Guest Checkout)** | `e4f41cef42604236b3ccde6c9b8f6f2a` | `UC006` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/ef084d5c885d42deae13062245459182:download) |
| 14 | **Đặt hàng thành công** | `f16e4ccf585e4964b515a9cadd6520f2` | `UC006`, `UC016`, `UC017` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/e06f9ee8a107422386048af0f61351a8:download) |
| 15 | **Chi tiết đơn hàng & Hủy đơn** | `b5c43055ca9b49e88db063b6fa965a99` | `UC020`, `UC021` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/3c2bb2b86aa3421e8845a222ced4e18a:download) |
| 16 | **Tra cứu đơn hàng Guest** | `aeda53162a424d048bd0a9133b87e210` | `UC007` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/0d9df9f838114fd08bc7cb5a93b17206:download) |
| 17 | **Khôi phục mật khẩu & Xác thực email** | `39504c349f024c5daa3323d261db6529` | `UC008`, `UC010` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/5e7dccd54b6a4022b49348703410dd5c:download) |
| 18 | **Sổ địa chỉ & Form Thêm/Sửa** | `699a9c21257e44419cd12cc9643cc5a3` | `UC012` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/37cba42d8e4a4bf687a24a70dec3349a:download) |
| 19 | **Trung tâm Thông báo** | `1addaf2546f74e3d81e92bbbbef29140` | `UC022`, `UC023` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/7386ca32e4754f2ba45b8e4e9b6d15b2:download) |
| 20 | **Quét mã QR / Barcode sản phẩm** | `4e47f27e1ec54dd29f6c7626559d51ce` | `NF09` *(Di động nâng cao)* | [Xem ảnh](https://stitch.googleapis.com/v1/projects/15208835719869565090/files/5b70d5c7dd9d4e64aa2f26ebcec9fc30:download) |

---

## 3. Component dùng chung ánh xạ sang `store-app/`

- **Điều hướng & Shell:** `TopEditorialHeader` (wordmark + icon QR + chuông thông báo), `BottomTabs` (`Cửa hàng`, `Giỏ hàng`, `Đơn hàng`, `Hồ sơ` — nền Cream `#F3EDE4`, viền Greige `#D4C9BC`).
- **Bộ lọc & Tags:** `EditionPillSwitcher` (`1023 · MY SELECT` / `1201 · HOLIDAY`), `EditFilterChips` (`Tất cả`, `ASA EDIT`, `RUKA EDIT`, `DUO EDIT`), `FilterSheet` (bộ lọc giá/sort/danh mục), `StatusBadge` (Blush/Sky/Mint).
- **Sản phẩm & Biến thể:** `ProductGridCard` (ảnh `3:4` bằng `expo-image`, tên serif, giá VND, color dots, badge `Hết hàng`), `VariantColorSwatch`, `SizeSelectorPill` (`minHeight: 44`), `QrScanResultSheet`.
- **Giỏ hàng & Thanh toán:** `FreeShipProgressBanner` (ngưỡng `2.000.000 ₫` từ BE), `QuantityStepper` (`- 1 +`, tap target `>= 44px`), `PaymentRadioCard` (`COD` / `SEPAY`), `SepayCountdownCard`, `OrderSuccessView`, `OrderTimeline`, `GuestOrderLookupCard`.
- **Tài khoản, Địa chỉ & Thông báo:** `LabeledInput` (label phía trên + hiển thị lỗi `ProblemDetail.field`), `AddressCard` + `AddressFormSheet`, `NotificationRow`, `Button` & `StateView` đã có ở Slice 0.
