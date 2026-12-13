# doc.md — Luật code dự án SNIDEL × ASA & RUKA Store (Web + App)

> Tài liệu này là **luật bắt buộc** cho mọi phiên code của dự án (người và AI). Đọc **Mục 0 trước tiên** ở đầu mỗi phiên.
> Nguồn tham khảo: BE Lamborghini của Pharita (đã đọc code thật, xem Mục 4), skill global `backend-java`, và yêu cầu 4 môn IUH.

---

## 0. Khởi động phiên (BẮT BUỘC, không được bỏ qua)

Mỗi phiên mới, trước khi viết dòng code nào, AI phải làm đúng thứ tự:

1. **Đọc file này (`doc.md`)** và `docs/progress-ledger.md` (nếu có) để biết đang ở slice nào.
2. **Nạp skill mặc định (Always-On Core)** từ `C:\Users\amind\.agents\skills\`:
   - Quy trình: `brainstorming` (trước việc sáng tạo mới), `writing-plans`, `incremental-implementation`, `systematic-debugging`, `verification-before-completion`, `subagent-driven-development`.
   - Kỹ thuật lõi: `test-driven-development`, `security-and-hardening`, `api-and-interface-design`, `git-workflow-and-versioning`, `using-git-worktrees`.
   - Review: `ponytail-review` / `ponytail-audit` (cuối feature, trước merge).
   - Tri thức: `graphify` (nếu có `graphify-out/`), `obsidian-to-skill`.
3. **Nạp pack theo loại việc** (từ `C:\Users\amind\.agents\skill-packs\`):
   - Làm **BE** → `backend-java`: `java-springboot` (luôn nạp), `java-architect`, `spring-boot-engineer`, `java-hibernate-jpa` + `jpa-patterns` (khi đụng entity/query), `spring-security` (auth), `spring-boot-testing` + `java-junit` (test), `springboot-verification` (trước khi báo xong), `spring-observability` (khi làm metrics/deploy). Dùng `spring-boot-4-migration` chỉ khi có yêu cầu nâng version.
   - Làm **FE/App** → `frontend-ui` + `mobile-react-native` (Expo, Callstack best practices); UI/brand → `design-brand`.
   - Làm **deploy/kiến trúc/tài liệu** → `architecture-infra` (`architecture-designer`, `documentation-and-adrs`, `performance-optimization`, CI/CD, Docker) và `database` nếu đụng schema/SQL.
4. **Nói rõ cho Pharita** những skill đã nạp (1 dòng) rồi mới làm.
5. **Detect, không đoán:** đọc `pom.xml` / `package.json` để biết version thật; không tự nâng version, không tự thêm hạ tầng (broker, cache, DB mới) khi chưa hỏi.

> Quên nạp skill = vi phạm luật. Nếu không chắc skill nào cần, nạp thừa còn hơn thiếu.

---

## 1. Bối cảnh & ràng buộc

| Mục | Nội dung |
|---|---|
| Sản phẩm | Web + App bán quần áo thương hiệu **SNIDEL × ASA & RUKA** |
| Landing | Web riêng (`snidel-asa-ruka.vercel.app`, repo `s0nwchef/SNIDEL-X-ASA-RUKA-Academy-Product`). Nút **Store** trỏ sang domain store |
| 4 môn gộp | Kiến trúc & TK PM · Di động nâng cao · Công nghệ mới · Quản lý dự án CNTT |
| Yêu cầu giảng viên | **Deploy thật FE + BE + DB**, có **số liệu đo được** sau khi deploy |
| Ngôn ngữ | Code/identifier/commit: **tiếng Anh**. Chữ hiển thị UI, thông báo lỗi cho người dùng: **tiếng Việt**. Comment giải thích nghiệp vụ: tiếng Việt |

**Quyết định đã chốt (đổi phải ghi ADR):**
- BE: Java 21 + Spring Boot (cùng dòng với Lamborghini: Boot 4.x, `spring-boot-starter-webmvc`, Jackson 3). Xác nhận version thật bằng `pom.xml` khi scaffold.
- DB: **MySQL** (relational, ACID, FK). Không dùng MongoDB. Giữ code tương thích MariaDB nếu host buộc đổi.
- Kiến trúc BE: **Modular Monolith** (Mục 3).
- FE: **Expo (Expo Router) universal**: một codebase cho web + iOS/Android.

---

## 2. Cấu trúc repo

```
snidel-store/
├─ doc.md                       # file này
├─ docs/
│  ├─ adr/                      # Architecture Decision Records (0001-...md)
│  ├─ architecture/             # sơ đồ C4/UML/ERD (mermaid/drawio)
│  ├─ pm/                       # charter, WBS, gantt, risk register, cost (môn QLDA)
│  ├─ metrics/                  # kết quả load test, lighthouse, uptime (số liệu deploy)
│  └─ progress-ledger.md        # slice nào xong/đang làm
├─ backend/                     # Spring Boot (Maven wrapper)
├─ store-app/                   # Expo universal (web + app)
├─ infra/                       # Dockerfile, docker-compose.yml, scripts
└─ .github/workflows/           # CI/CD
```

Landing giữ repo riêng. Không trộn code landing vào repo này.

---

## 3. Kiến trúc BE: Modular Monolith, package-by-feature

### 3.1 Nguyên tắc
Một JVM, một DB, nhưng **chia module theo nghiệp vụ** (khác Lamborghini chia theo lớp kỹ thuật). Mỗi module có đủ controller → service → repository → entity của riêng nó.

```
com.snidel.store
├─ identity/       # đăng ký, đăng nhập, JWT, vai trò, profile, địa chỉ
├─ catalog/        # sản phẩm, danh mục, biến thể (size/màu), tồn kho, ảnh
├─ cart/           # giỏ hàng
├─ order/          # đặt hàng, trạng thái, lịch sử
├─ payment/        # COD, cổng thanh toán (Strategy)
├─ notification/   # email + thông báo trong app (nghe event)
├─ admin/          # thống kê, quản trị (chỉ gọi qua api của module khác)
└─ shared/         # config, exception, security, util, base types (không chứa nghiệp vụ)
```

Trong mỗi module:
```
order/
├─ OrderController.java
├─ OrderService.java            # class cụ thể; chỉ tách interface + Impl khi có >1 cách làm (payment, notification, storage)
├─ OrderRepository.java
├─ Order.java, OrderItem.java   # entity (KHÔNG ra ngoài module)
├─ dto/                         # record request/response
├─ event/                       # OrderPlacedEvent, ...
└─ api/                         # CỔNG DUY NHẤT cho module khác gọi (facade/interface + DTO công khai)
```

### 3.2 Luật ranh giới (thi môn Kiến trúc sẽ bị hỏi đúng chỗ này)
- Module A **chỉ gọi module B qua `B.api`**. Cấm import `entity`/`repository` của module khác.
- Quan hệ giữa module bằng **ID** (`Long productId`), không `@ManyToOne` xuyên module.
- Hiệu ứng phụ (gửi mail, thông báo, cập nhật thống kê) đi qua **domain event** (`ApplicationEventPublisher`), không gọi trực tiếp.
- `shared/` không phụ thuộc module nghiệp vụ nào.
- Muốn kiểm tra cơ học: **hỏi Pharita trước khi thêm** `Spring Modulith` hoặc `ArchUnit` để test ranh giới (đề xuất mạnh vì có thể đo được và đưa vào báo cáo).
- Khi thầy yêu cầu microservices: tách `notification` (hoặc `payment`) ra service riêng sau; đã có `api` + event nên tách rẻ. Ghi ADR.

### 3.3 Design pattern bắt buộc có (cho môn Kiến trúc)
| Pattern | Dùng ở đâu |
|---|---|
| Strategy | `payment` (COD / VNPay-sandbox / ...), tính phí ship, mã giảm giá |
| Factory | tạo `PaymentProcessor`, tạo notification theo kênh |
| Observer / Domain Event | `OrderPlaced` → notification, thống kê |
| Repository | Spring Data JPA |
| DTO / Mapper | mọi response; không trả entity |
| State | vòng đời `OrderStatus` (Mục 6.3) |
| Facade | `api` của từng module |
| Singleton | do Spring quản lý (giải thích trong báo cáo) |

Mỗi pattern phải có chú thích 1 dòng "vì sao dùng" và nằm trong ADR/báo cáo.

---

## 4. Rút kinh nghiệm từ BE Lamborghini (đã đọc code)

**Giữ lại / tái sử dụng:**
| Của Lamborghini | Áp dụng cho Store |
|---|---|
| `Controller → Service → Repository`, constructor injection (`@RequiredArgsConstructor`) | Giữ |
| DTO là `record`, tách khỏi entity (`dto/.../request|response`) | Giữ, bắt buộc |
| `AppException` (abstract, có `status` + `field`) + `BadRequest/NotFound/Conflict/Forbidden/Unauthorized` + `GlobalExceptionHandler` | Giữ mô hình; nâng lên `ProblemDetail` (Mục 5.6) |
| `SecurityConfig`: stateless, CSRF off cho API, JWT resource server, role trong claim, `@EnableMethodSecurity`, 401/403 trả JSON | Giữ |
| Lấy user từ `@AuthenticationPrincipal Jwt` (subject = id), **không nhận id/email từ client** | Giữ, bắt buộc |
| Chống dò email khi login (`dummyHash`), khóa tạm sau 5 lần sai, `noRollbackFor` để vẫn lưu số lần sai | Giữ ý tưởng |
| `TokenBiThuHoi` (thu hồi token) | Giữ → `RevokedToken` |
| Test: Mockito cho service, `@WebMvcTest` + `SecurityConfig` thật + JWT giả cho controller | Giữ |
| Cấu hình bằng env (`${DB_URL}`, `${CORS_ORIGINS}`, `${PORT}`), `.env.example`, `openapi.yaml` | Giữ |
| Bộ tài liệu: kế hoạch test, tiêu chí đánh giá, nhật ký thay đổi | Giữ trong `docs/` |

**Lỗi/điểm yếu phát hiện, KHÔNG được lặp lại:**
| Phát hiện trong Lamborghini | Luật mới |
|---|---|
| `AppointmentService.datLich` **không có `@Transactional`**, vừa `save` vừa `thongBao...` vừa **gửi mail đồng bộ** trong request | Hàm ghi nhiều bước **phải** `@Transactional`. Gửi mail/thông báo qua event `@TransactionalEventListener(AFTER_COMMIT)` + `@Async`, lỗi mail **không** làm hỏng đơn |
| `register`: `xacNhanMatKhau.equalsIgnoreCase(matKhau)` → **mật khẩu so sánh không phân biệt hoa thường** (bug bảo mật) | So sánh mật khẩu luôn dùng `equals` |
| Service nhận 9 dependency, dùng thẳng repository của nhiều domain (`Showroom`, `Xe`, `KhachHang`, `NhanVien`, ...) | Tối đa ~5 dependency/service. Cần dữ liệu module khác → gọi `api` của module đó |
| Vừa có `AppException` vừa còn `ResponseStatusException` | Chỉ một hệ: `AppException` → `ProblemDetail` |
| Service là class cụ thể, ít interface | Interface ở những ranh giới có nhiều cách làm (payment, notification, storage) và ở `api` |
| Tên package/typo (`reponse`), trộn tiếng Việt/Anh | Chuẩn: `response`, tiếng Anh |
| `index-on-startup=true` (AI) làm khởi động chậm | Không có job nặng lúc startup; việc nặng chạy nền hoặc theo lệnh (ảnh hưởng cold start free tier) |
| Cấu hình `application.properties` đơn, không có profile/migration | Có profile `dev`/`prod`, dùng **Flyway** cho schema (Mục 5.7) |
| Không có Docker/CI | Có `Dockerfile`, `docker-compose.yml`, GitHub Actions từ sprint đầu |

---

## 5. Luật code BE (Spring Boot / Java)

### 5.1 Cơ bản
- Java 21: dùng `record` cho DTO, `switch` expression, pattern matching, `sealed` khi hợp lý. Không dùng API deprecated.
- **Constructor injection** (`@RequiredArgsConstructor`), không `@Autowired` field.
- Lombok: chỉ `@Getter`, `@Setter` (hạn chế trên entity), `@RequiredArgsConstructor`, `@Builder`, `@Slf4j`. **Cấm `@Data` và `@EqualsAndHashCode` mặc định trên entity.**
- Không hardcode giá trị cấu hình; đọc qua `@ConfigurationProperties` (ưu tiên hơn `@Value` rải rác).
- Không để secret trong code/properties/log. `.env` nằm trong `.gitignore`, chỉ commit `.env.example`.

### 5.2 Controller
- Mỏng: nhận request → validate → gọi **một** service method → trả DTO. Không logic nghiệp vụ, không gọi repository.
- Request là `record` + Bean Validation, controller dùng `@Valid`.
- Không trả entity. Không nhận `userId` từ client; lấy từ `Jwt`.
- Đường dẫn: `/api/v1/...`, danh từ số nhiều, HTTP verb đúng nghĩa; phân trang bằng `Pageable` + trả `Page` DTO ổn định (không lộ cấu trúc nội bộ của Spring).
- Mỗi endpoint có mô tả OpenAPI (springdoc) và nằm trong Postman/OpenAPI collection.

### 5.3 Service
- Là nơi **sở hữu transaction**: `@Transactional` trên method ghi; `@Transactional(readOnly = true)` trên method đọc.
- Một method = một use case. Tên theo nghiệp vụ: `placeOrder`, `cancelOrder`, không `doSomething`.
- Kiểm tra quyền sở hữu ở service (không tin client): ví dụ `findOrderOfUser(id, userId)` ném `NotFoundException` nếu không phải của user (không lộ sự tồn tại).
- Ném `AppException` con có `field` + message tiếng Việt cho người dùng.
- Proxy gotcha: `@Transactional`/`@Async`/`@Cacheable` **không chạy** khi gọi method cùng class hoặc trên `private`/`final`.

### 5.4 Repository & JPA (đọc `jpa-patterns`, `java-hibernate-jpa`)
- Tránh N+1: dùng `@EntityGraph` / `JOIN FETCH` / projection; có test hoặc log SQL chứng minh với endpoint danh sách.
- Quan hệ mặc định `LAZY`. Không `FetchType.EAGER` cho collection.
- Truy vấn danh sách trả **projection/DTO**, không load entity rồi map thủ công.
- Tiền tệ: `BigDecimal` (cột `DECIMAL(12,0)` hoặc `(12,2)`), **không dùng `double`**. Lưu **giá tại thời điểm đặt** vào `OrderItem` (snapshot), không join lại giá hiện tại.
- Audit: `createdAt`, `updatedAt` (`@EnableJpaAuditing` đặt trong class `@Configuration` riêng, không đặt trên `@SpringBootApplication`).
- Khóa lạc quan `@Version` cho entity bị cập nhật đồng thời (tồn kho, đơn).
- Cập nhật tồn kho **nguyên tử**:
  ```java
  @Modifying
  @Query("update ProductVariant v set v.stock = v.stock - :qty where v.id = :id and v.stock >= :qty")
  int decreaseStock(Long id, int qty); // trả 0 => hết hàng => ConflictException
  ```

### 5.5 Entity & DTO
- Entity chỉ trong module; DTO public chỉ qua `dto/` hoặc `api/`.
- Enum lưu `@Enumerated(EnumType.STRING)`.
- Equals/hashCode theo id (hoặc business key), không theo mọi trường.
- Mapper: viết tay hoặc MapStruct (hỏi trước khi thêm MapStruct). Không map trong controller.

### 5.6 Lỗi & validation
- Một `@RestControllerAdvice` duy nhất, chuẩn **`ProblemDetail` (RFC 9457)**: `status`, `title`, `detail` (tiếng Việt, cho người dùng), `field` (nếu lỗi ô nhập), `code` (mã ổn định cho FE xử lý).
- Map chuẩn: 400 validation · 401 chưa đăng nhập · 403 không đủ quyền · 404 không tồn tại · 409 xung đột (hết hàng, trùng email, sai trạng thái) · 423 bị khóa tạm · 500 không lộ stacktrace.
- Không `catch (Exception)` rồi nuốt. Log lỗi 5xx ở handler, **không log** mật khẩu/token/số thẻ/PII.
- Phân biệt **lỗi** ("Không lấy được...") với **rỗng** ("Chưa có dữ liệu") — trả `200` + mảng rỗng, không trả lỗi cho trường hợp rỗng.

### 5.7 Schema & migration
- **Flyway** quản lý schema (`db/migration/V1__init.sql`...). `spring.jpa.hibernate.ddl-auto=validate` ở prod; **cấm `update`/`create` ngoài dev local**.
- Mọi bảng có PK, FK, index cho cột lọc/sắp xếp thường dùng (`order.user_id`, `order.status`, `product.slug`...). Ràng buộc `NOT NULL`/`UNIQUE` đặt ở DB chứ không chỉ ở code.
- Charset `utf8mb4`.
- Dữ liệu seed tách riêng (`V__seed_*.sql` cho dev, hoặc script có cờ), **không seed dữ liệu giả vào prod**.

### 5.8 Bảo mật (đọc `spring-security`, `security-and-hardening`)
- Stateless JWT, access token ngắn (≤ 60 phút) + refresh token (nếu làm) có thu hồi. Mật khẩu `BCrypt`.
- Phân quyền hai lớp: `SecurityFilterChain` theo đường dẫn + `@PreAuthorize` trên service nhạy cảm. Mặc định **deny** (`anyRequest().authenticated()`), mở `permitAll` tường minh và tối thiểu.
- Vai trò: `CUSTOMER`, `STAFF`, `ADMIN`. Quyền ghi sản phẩm/đơn chỉ `STAFF`/`ADMIN`.
- CORS: allow-list lấy từ env (`CORS_ORIGINS`), không `*` ở prod. Cần cho: domain store web, localhost dev. App native không bị CORS.
- Rate limit cho login/đăng ký/OTP; khóa tạm sau N lần sai (học từ `AuthService`).
- Upload ảnh: kiểm tra loại file + dung lượng; lưu ngoài DB (object storage), DB chỉ giữ URL.
- Webhook thanh toán: **xác thực chữ ký**, idempotent theo mã giao dịch.
- Không tin giá/số lượng/tổng tiền từ client: **tính lại ở server**.

### 5.9 Bất đồng bộ & hiệu ứng phụ
- Event nội bộ: `ApplicationEventPublisher` + `@TransactionalEventListener(phase = AFTER_COMMIT)`; xử lý chậm thêm `@Async` (cấu hình executor riêng trong `@Configuration`).
- **Không** thêm Kafka/RabbitMQ/Redis nếu chưa hỏi Pharita (tốn RAM free tier).
- Không đặt job nặng ở `@PostConstruct`/startup.

### 5.10 Cấu hình, log, quan sát
- Profile `dev` (docker-compose DB local), `prod` (env). Cổng lấy từ `${PORT:8080}`.
- Spring Boot Actuator: `/actuator/health` (liveness/readiness) công khai, các endpoint khác bảo vệ. Micrometer metrics.
- Log JSON/có correlation id khi deploy; mức log hợp lý, không log dữ liệu nhạy cảm.
- Heap tune cho container nhỏ (ví dụ `-XX:MaxRAMPercentage=70`) và đo cold start.

### 5.11 Test (đọc `spring-boot-testing`, `java-junit`, `test-driven-development`)
- Bug fix: viết test tái hiện **trước**. Feature: Implement → Test → Verify theo slice.
- Tầng service: Mockito thuần (nhanh). Tầng controller: `@WebMvcTest` + `SecurityConfig` thật + JWT giả. Tầng repository/transaction: `@DataJpaTest`/Testcontainers MySQL (cần Docker). Luồng quan trọng (đặt hàng, hủy, hết hàng, đồng thời) phải có **test tích hợp**.
- Test phải kiểm: thành công, validation fail, không có quyền, không tìm thấy, xung đột/hết hàng, **truy cập đơn của người khác**.
- Slice-test gotcha: `@EnableJpaAuditing/@EnableAsync/@EnableCaching/@EnableScheduling` đặt trong `@Configuration` riêng.
- Mục tiêu: coverage service/nghiệp vụ lõi ≥ 70% (đo bằng JaCoCo), ghi vào báo cáo; test không được gọi mạng/mail thật.

### 5.12 Verify cơ học trước khi báo "xong"
Chạy (và dán kết quả tóm tắt): `./mvnw verify` (đọc `springboot-verification`), khởi động app, gọi thử endpoint chính, kiểm tra `/actuator/health`. Chưa chạy = chưa xong.

---

## 6. Nghiệp vụ Store (suy ra từ cách Lamborghini mô hình hóa)

### 6.1 Ánh xạ khái niệm
| Lamborghini | Store |
|---|---|
| `DongXe` → `Xe` (phiên bản) | `Category` / `Product` |
| `CauHinh`, `TuyChonCauHinh` (màu, option), `XeTuyChonCauHinh` | `ProductVariant` (size × màu, SKU, giá, tồn kho), ảnh theo màu |
| `LichHen` + `TrangThaiLichHen` (CHO_XAC_NHAN → DA_XAC_NHAN → HOAN_THANH / TU_CHOI / HUY) | `Order` + `OrderStatus` (State machine, Mục 6.3) |
| `KhachHang`, `NhanVien`, `QuanTriVien`, `VaiTro` | `User`, vai trò `CUSTOMER/STAFF/ADMIN` |
| `ThongBao` | `Notification` (in-app) + email |
| `TokenBiThuHoi`, `XacThucEmail` | `RevokedToken`, `EmailVerification` |
| `AdminStatisticsService` (+PDF) | Thống kê doanh thu, top sản phẩm, xuất báo cáo |
| Khách chưa đăng nhập vẫn đặt lịch (khớp theo email) | Cho phép **guest checkout** (khớp đơn theo email/SĐT), gộp vào tài khoản khi đăng ký |
| Khóa tài khoản `BI_KHOA`, `TrangThaiXe`... | Soft-state: `ACTIVE/HIDDEN` cho sản phẩm, `LOCKED` cho user (không xóa cứng dữ liệu đã có đơn) |

### 6.2 Use case tối thiểu (MVP)
Khách: xem/lọc/tìm sản phẩm · chi tiết (chọn size/màu) · giỏ hàng · checkout (địa chỉ, ship, thanh toán) · xem/hủy đơn · hồ sơ + địa chỉ · đăng ký/đăng nhập (email + Google).
Admin/Staff: CRUD sản phẩm/biến thể/tồn kho/ảnh · xử lý đơn (xác nhận → giao → hoàn tất / từ chối) · quản lý user · thống kê.

### 6.3 Vòng đời đơn (State machine)
```
PENDING ──confirm──▶ CONFIRMED ──ship──▶ SHIPPING ──deliver──▶ COMPLETED
   │                     │
   └──cancel/reject──────┴──▶ CANCELLED / REJECTED   (hoàn tồn kho)
```
- Chuyển trạng thái chỉ qua **một** method kiểm tra hợp lệ (như `AppointmentService` kiểm trạng thái trước khi hủy/đổi). Chuyển sai → `ConflictException`.
- Đặt hàng (`placeOrder`) trong **một transaction**: kiểm tra giỏ → tính lại giá ở server → trừ tồn kho nguyên tử → tạo `Order` + `OrderItem` (snapshot giá) → xóa giỏ → phát `OrderPlacedEvent`. Mail/thông báo xử lý sau commit.
- Hủy/từ chối: hoàn tồn kho trong cùng transaction.
- Thanh toán: `PaymentStrategy` (COD trước; cổng online ở chế độ sandbox). Webhook idempotent.

### 6.4 Quy tắc dữ liệu
- Mã đơn dạng đọc được (`SO-2026-000123`) sinh ở server; mã hiển thị khác khóa chính.
- Xóa mềm cho sản phẩm đã từng có trong đơn.
- Thời gian lưu UTC, hiển thị theo `Asia/Ho_Chi_Minh` ở FE.

---

## 7. Luật FE / App (Expo universal)

- **Expo Router** (file-based), TypeScript **strict**. Một codebase chạy web + iOS + Android; code riêng nền tảng dùng `Platform.select` / file `.web.tsx`.
- Cấu trúc theo feature: `features/{catalog,cart,checkout,orders,auth}/{components,hooks,api,types}`; `components/ui` cho thành phần dùng chung.
- Gọi API: một `apiClient` duy nhất (base URL từ `EXPO_PUBLIC_API_URL`), gắn token, xử lý 401 (refresh/đăng xuất), map lỗi `ProblemDetail` → thông báo tiếng Việt, hiển thị lỗi theo `field`.
- Dữ liệu server: TanStack Query (cache, retry, phân trang). State cục bộ gọn (Zustand/Context) — hỏi trước khi thêm thư viện mới.
- Token lưu ở `expo-secure-store` (native) / cookie httpOnly hoặc bộ nhớ (web); không lưu token ở nơi lộ.
- Giao diện: theo đúng bảng màu/typography của landing; tối giản, tương phản đạt chuẩn, **không gradient neon, không animation thừa** (Unslop). Dùng ảnh/dữ liệu thật từ API; **không fallback dữ liệu giả** làm sai nghiệp vụ. Phân biệt rõ trạng thái **lỗi** và **rỗng**; có loading skeleton.
- Accessibility: label cho input/nút, kích thước chạm tối thiểu 44px, thứ tự focus hợp lý.
- Hiệu năng: danh sách dùng `FlatList`/`FlashList`, ảnh tối ưu (`expo-image`, kích thước phù hợp), tránh re-render thừa (Callstack best practices).
- Web: tối ưu cho Lighthouse; meta/title cơ bản. Hạn chế SEO của SPA được ghi nhận trong ADR; trang cần SEO nằm ở landing.
- Tính năng app cho môn Di động nâng cao (chọn ≥ 3, ghi vào báo cáo): push notification, đăng nhập Google, camera/ảnh, lưu offline (SQLite/MMKV), deep link, thanh toán, quét mã.
- Test: Jest + React Native Testing Library cho logic/hook/component chính; E2E luồng mua hàng (Playwright cho web, Maestro/Detox tùy chọn).
- Cấm `console.log` còn sót khi merge, cấm `any` không giải thích.

---

## 8. Deploy & số liệu (điều thầy cô chấm)

### 8.1 Sơ đồ triển khai
| Thành phần | Nơi chạy | Ghi chú |
|---|---|---|
| Landing | Vercel (đã có) | nút Store → domain store |
| Store web (Expo export) | Vercel | `npx expo export -p web`, output `dist` |
| BE (Docker) | Render hoặc Railway | free tier có cold start; cân nhắc gói trả phí nhỏ |
| DB MySQL managed | Quyết định sau khi kiểm giá/hạn mức (TiDB Cloud Starter, Railway…) | Kiểm FK/transaction hoạt động đúng với host đã chọn |
| App | Expo EAS build (APK) / Expo Go cho demo | |

Quyết định hosting cuối cùng phải có ADR (so sánh chi phí, cold start, giới hạn).

### 8.2 Số liệu phải đo và lưu ở `docs/metrics/`
- **API**: k6/JMeter ở 10/50/100 VU: RPS, p50/p95/p99, tỷ lệ lỗi, trên endpoint danh sách sản phẩm, chi tiết, thêm giỏ, đặt hàng.
- **Web**: Lighthouse (Performance/LCP/CLS) mobile + desktop; Vercel Analytics.
- **Uptime**: UptimeRobot ≥ 7 ngày; ghi cold start (request đầu sau khi ngủ).
- **Tài nguyên**: RAM/CPU container, thời gian khởi động JVM, dung lượng DB.
- **Chất lượng**: số test, coverage, thời gian CI, số deploy thành công.
- Mỗi số liệu ghi **ngày đo, cấu hình máy chủ, tool, lệnh/kịch bản** để tái lập.

### 8.3 CI/CD (GitHub Actions)
`push/PR` → build + `./mvnw verify` + lint/test FE → build Docker image → deploy (main). Secret ở GitHub/host, không commit. Có health-check sau deploy; có hướng dẫn rollback.

---

## 9. Quy trình làm việc

- **Slice dọc nhỏ** (incremental): mỗi slice = 1 use case xuyên BE → API → FE, có test, chạy được. Ghi vào `docs/progress-ledger.md` (đã xong/đang làm/blocked) để không mất dấu khi `/compact`.
- Thứ tự gợi ý: **Slice 0 (contract)**: ERD + OpenAPI + ADR kiến trúc → Auth → Catalog → Cart → Order (+Payment COD) → Admin/Stats → Deploy & đo → Tối ưu.
- Task phức tạp: `brainstorming` → `writing-plans`. Bug khó: `systematic-debugging`; tối đa 3 lượt thử cùng cách rồi đổi hướng.
- Git: nhánh `feat/…`, `fix/…`; commit theo **Conventional Commits** (`feat(order): ...`); PR nhỏ; không force-push `main`. Không commit `.env`, file build, secret.
- Quality gate cuối feature: build + test xanh → `ponytail-review`.
- **Cấm** tự `push`/merge/deploy/xóa dữ liệu thật khi chưa được Pharita đồng ý.

---

## 10. Definition of Done (một slice chỉ "xong" khi)

- [ ] Đúng luật ranh giới module (không import chéo entity/repository).
- [ ] DTO là record, không lộ entity; lỗi chuẩn `ProblemDetail`; thông báo tiếng Việt.
- [ ] Hàm ghi có `@Transactional`; hiệu ứng phụ qua event sau commit.
- [ ] Không tin dữ liệu client (giá, tổng, userId); kiểm quyền sở hữu.
- [ ] Có test: thành công + lỗi + quyền + xung đột; `./mvnw verify` xanh; FE type-check + test xanh.
- [ ] Migration Flyway kèm theo nếu đổi schema; không `ddl-auto=update`.
- [ ] OpenAPI/Postman cập nhật; ADR nếu có quyết định kiến trúc mới.
- [ ] Không secret/PII trong code, log; có `.env.example` khi thêm biến.
- [ ] Đã chạy thật (khởi động, gọi API/mở màn hình) và ghi kết quả.
- [ ] Cập nhật `progress-ledger.md`; nếu liên quan deploy thì có số liệu trong `docs/metrics/`.

---

## 11. Việc cần Pharita quyết định (chưa chốt)

1. Có thêm **Spring Modulith / ArchUnit** để test ranh giới module không?
2. **Hosting BE + DB** (free có cold start vs trả khoảng 5–10 USD/tháng).
3. **Cổng thanh toán** online (VNPay sandbox/MoMo) hay chỉ COD cho MVP.
4. Thầy môn Kiến trúc có **bắt buộc microservices** không (nếu có → tách `notification`).
5. Số thành viên nhóm + phân công module (ghi vào `docs/pm/`).
6. Thư viện FE ngoài chuẩn (TanStack Query, Zustand, NativeWind…) — duyệt trước khi thêm.
