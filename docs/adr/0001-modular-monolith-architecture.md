# ADR-0001: Kiến trúc Modular Monolith (Package-by-Feature) cho Backend

- **Trạng thái:** Đã chốt (2026-12-13)
- **Liên quan:** Môn Kiến trúc & Thiết kế Phần mềm, `BE-DB-RULES.md` §3

## Bối cảnh
Dự án SNIDEL × ASA & RUKA Store cần phát triển nhanh trên gói hạ tầng miễn phí (free-tier RAM hạn chế), đồng thời phải đáp ứng yêu cầu học thuật của môn Kiến trúc & Thiết kế Phần mềm về ranh giới module rõ ràng, áp dụng đầy đủ design pattern và khả năng mở rộng tách service nếu cần. Ở codebase tham chiếu trước đây (Lamborghini), code được chia theo lớp kỹ thuật (`controller/`, `service/`, `repository/`), dẫn đến một service phụ thuộc tới 9 repository của nhiều domain khác nhau.

## Quyết định
Áp dụng kiến trúc **Modular Monolith** theo mô hình **package-by-feature** trong một JVM duy nhất (`com.snidel.store`), gồm 8 module: `identity`, `catalog`, `cart`, `order`, `payment`, `notification`, `admin`, `shared`.

Luật ranh giới bắt buộc (đồ thị phụ thuộc dạng DAG không chu trình):
1. Module A chỉ gọi Module B qua cổng công khai `<B>.api` (Facade interface + DTO `record`).
2. Cấm phụ thuộc vòng giữa các module (đặc biệt `order <-> payment`): `order` gọi `payment.api` khi khởi tạo/hoàn tiền, còn chiều webhook từ `payment` về `order` đi qua Domain Event đồng bộ trong cùng transaction (`PaymentWebhookVerifiedEvent` qua `@EventListener`).
3. Cấm import trực tiếp `Entity` hoặc `Repository` của module khác; quan hệ xuyên module ở tầng JPA chỉ lưu scalar ID (`Long userId`, `Long variantId`).
4. Hiệu ứng phụ (tạo thông báo, gửi email) đi qua `ApplicationEventPublisher` + `@TransactionalEventListener(AFTER_COMMIT)` + `@Async`.
5. Áp dụng 8 Design Pattern bắt buộc: Strategy, Factory, Observer/Event, Repository, DTO/Mapper, State, Facade, Singleton.

## Phương án thay thế đã cân nhắc
- **Microservices ngay từ đầu:** Tốn RAM/CPU cho nhiều container trên free-tier, tăng độ phức tạp distributed transaction (Saga) và debug mạng khi nhóm cần giao hàng nhanh.
- **Monolith chia theo lớp kỹ thuật:** Dễ gây "Big Ball of Mud", ghép nối chéo giữa các domain (như điểm yếu đã rút kinh nghiệm từ BE Lamborghini).

## Hệ quả
- **Tích cực:** Deploy 1 container gọn nhẹ (phù hợp free-tier), giữ được ACID transaction cục bộ khi đặt hàng/trừ kho, ranh giới module sạch sẽ. Nếu cần tách microservice (`notification` hoặc `payment`), chỉ cần thay triển khai sau lớp `<module>.api` và event bus mà không phá domain `order`.
- **Đánh đổi:** Phải kỷ luật tuân thủ ranh giới package; có thể bổ sung ArchUnit/Spring Modulith kiểm tra tự động nếu Pharita chốt ở bước sau.
