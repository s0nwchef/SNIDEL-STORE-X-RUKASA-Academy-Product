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

---

## 4. Phiên bản v2 — Modern iPhone Style (Figma + 2 Envato Kits × Màu SNIDEL)

> **Tham khảo đã hợp nhất:** Figma `E-Commerce Mobile iPhone App` (`GpQNSCaE3qo9dbAxGWQ9vD`) + Envato `Ecommerce Mobile App` (`@Budiarti_Design`) + Envato `Fashion eCommerce Mobile App UI Kit` (`@Meizun_Studio`) — **giữ nguyên 100% bảng màu SNIDEL** (Ivory `#FAF7F2`, Cream `#F3EDE4`, Greige `#D4C9BC`, Charcoal `#1F1B1A`, Mocha `#7A6658`, pastel Blush/Lavender/Sky/Mint), **đổi font sang `Poppins`** (`400/500/600/700`) và bố cục bo tròn hiện đại (`15px–30px`).

| Hạng mục v2 | Giá trị |
|---|---|
| **Stitch Project Name** | `SNIDEL × ASA & RUKA — Mobile Store App v2 (Modern iPhone Style)` |
| **Project ID** | `3835739977826706311` (`projects/3835739977826706311`) |
| **Design System ID** | `assets/94edcc8bd7244e278c798262de42e846` |
| **Font đã đồng bộ vào `store-app/`** | `@expo-google-fonts/poppins` (`Poppins_400Regular`, `500Medium`, `600SemiBold`, `700Bold`) |
| **Radii chuẩn mới** | `sm: 10`, `md: 15`, `lg: 20`, `xl: 28`, `sheet: 30`, `pill: 9999` |

### Danh sách 20 Màn hình v2 trên Stitch

| # | Màn hình v2 | Stitch Screen ID | Điểm nhấn UI/UX mới | Screenshot Preview |
|---|---|---|---|---|
| 1 | **Trang chủ Cửa hàng** | `b09a7901da80487f881635bf274e62df` | Search pill Blush→Cream, Hero bo `28px`, danh mục tròn, lưới 2 cột + nút túi Charcoal góc dưới phải, Floating Charcoal Pill Nav | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/b612ca121a7748469e88e8e64eacbe6a:download) |
| 2 | **Chi tiết sản phẩm** | `0e260edfd902446a87bd81cc1be145ee` | Sân khấu ảnh Lavender/Cream + pill dọc nổi chọn màu bên phải, bottom sheet bo `30px` chọn size `15px` & stepper | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/2375a8254af0405a9fa9c4f6010c0407:download) |
| 3 | **Giỏ hàng** | `9602abe29a9f4c0b9f93b3725155d6a5` | Thẻ ngang bo `20px`, kẻ nét đứt Greige, sheet bo `30px` `Có thể bạn sẽ thích` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/583641e40f5b4ca2b789bb9bf282e6e6:download) |
| 4 | **Đặt hàng thành công (`CẢM ƠN`)** | `8c2eab828fef4e50b377ee595fbd7ed3` | Chữ `CẢM ƠN` cỡ lớn `Poppins Bold` xếp lớp sau ảnh sản phẩm trên nền Ivory→Blush | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/769d2cc5b32c4e61804913592febb717:download) |
| 5 | **Tìm kiếm & Bộ lọc** | `10ee305112bf44ba950400b9c63a87e7` | Chip lọc bo tròn, hàng danh mục con, thẻ sản phẩm `28px`, thanh giỏ hàng dính đáy | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/dbc5f68aecdb4a20aecd26b0652f1e94:download) |
| 6 | **Thanh toán (Member & Guest)** | `3d28aae263a84cd9bb9d133a42e3064d` | Tab pill Member/Guest, thẻ địa chỉ `24px`, radio card `20px` COD/SePay | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/62d66bb3c12043608e493c481e07cd31:download) |
| 7 | **Thanh toán SePay** | `ae5a93ffd4a34765b8c620f3ed2e1372` | Pill đếm ngược Blush, thẻ QR bo `28px`, nút kiểm tra trạng thái & thanh toán lại | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/2d24ac8dc1c34e30a2fb09b5d741feaf:download) |
| 8 | **Đơn hàng & Tra cứu Guest** | `146448326eac422b82f7eaa95da6e025` | Tab trạng thái bo tròn, thẻ đơn `24px` kèm timeline 4 bước & Floating Nav | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/cdaa594d54a948648b3173c8e8d38051:download) |
| 9 | **Chi tiết đơn hàng (Receipt)** | `f56a694204d44712992ec4e06e029cd1` | Bố cục biên nhận sạch gọn (mã copy, vận đơn, bảng chi phí thẳng hàng, hủy đơn) | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/72d42aa39ebe4daeb59edd3ae4b16bb1:download) |
| 10 | **Đăng nhập, Đăng ký & Quên MK** | `840337a8137f4cc49c118e71d6ef41fb` | Segmented pill, input bo `16px` có label rõ phía trên, Google login & ghi chú gộp đơn | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/81f9653a900e491bb195d172088974aa:download) |
| 11 | **Hồ sơ, Địa chỉ & Thông báo** | `e9e98be39b424a64a8e59b412af37610` | Thẻ bo `24px`, tag `Mặc định`, chấm Blush thông báo chưa đọc, quét mã QR, Floating Nav | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/bb3ba320f0d54371bc7a83cb7c1c5cc4:download) |
| 12 | **Phòng thử đồ AI & QR** | `2b6bd2291c2e4031b903d97d1eaeb63e` | Sân khấu thử đồ `28px` nền Lavender, slider `Ảnh gốc | Sau khi thử` & sheet chọn trang phục `30px` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/df84b12fdab2455ba0a266f022413aad:download) |
| 13 | **Chào mừng (Onboarding)** | `d079bb4c976f4e85b197027fe02c9cfb` | Ảnh lookbook full-bleed chuyển Ivory, badge Blush `CỬA HÀNG CHÍNH THỨC`, CTA pill `Khám phá cửa hàng` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/83536c3769f4418b8a6d3d7d6e15d6c1:download) |
| 14 | **Bộ lọc & Sắp xếp (Filter Sheet)** | `84f3cbe68ba74b81abe48ab330890c9e` | Sheet bo `30px`, pill lọc sắp xếp/bộ sưu tập/edit/danh mục, input khoảng giá `16px` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/e4d39067e44940da8ba15d34bedec819:download) |
| 15 | **Đặt hàng nhanh (Guest Checkout)** | `8da42dd3569c48d9a79f18fa7a9d2b25` | Banner gộp đơn, form bo `24px` label rõ ràng (`guestEmail`, `guestPhone`, địa chỉ), radio COD/SePay | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/39cd27479fd040759b8e847b1a75484f:download) |
| 16 | **Tra cứu đơn hàng (Guest)** | `3dbe33b429f043f38075a943beb49d41` | Form tra cứu `Mã đơn + Email/SĐT`, thẻ kết quả `24px` kèm vận đơn GHTK | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/e4a16237fe594962bb043010607153fd:download) |
| 17 | **Khôi phục MK & Xác thực Email** | `588c347a5ad549eba2ad92b2dd36861e` | Form reset MK bo `24px` + thẻ trạng thái xác thực email gộp đơn Guest | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/bb015bd6b45643c998caa0b46c9a643b:download) |
| 18 | **Sổ địa chỉ & Form Thêm/Sửa** | `1187d016652641bb8ee50dfc0a08dfb6` | Thẻ địa chỉ bo `24px` (tag Mint `Mặc định`), form thêm địa chỉ & toggle mặc định | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/c560c0b9a7c44861a7efa491658c4c26:download) |
| 19 | **Trung tâm Thông báo** | `1d2429b54fe846dab2ac3b0efb1a962a` | Nhóm `Hôm nay` / `Trước đó`, thẻ bo `20px`, chấm Blush chưa đọc & nút `Đọc tất cả` | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/455bd1da1581440ca50ae9c123192a40:download) |
| 20 | **Quét mã QR / Barcode** | `d2406ea5a17d4d56985a7df858cbe00f` | Khung ngắm camera kèm flash/chọn ảnh + bottom sheet `30px` kết quả sản phẩm | [Xem ảnh](https://stitch.googleapis.com/v1/projects/3835739977826706311/files/95a306c02f19452aab1294fdd41edce8:download) |
