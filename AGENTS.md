# AGENTS.md — Quy ước Phát triển Dự án HVAC Home Manager (v2.1)

Tài liệu này quy định các nguyên tắc kỹ thuật bắt buộc cho mọi thành viên và AI agent khi làm việc trên repository **hvac-home-manager**.

## 1. Nguồn chuẩn nghiệp vụ (Single Source of Truth)
- Mọi chức năng, trường dữ liệu, luồng nghiệp vụ và trạng thái phải bám sát tài liệu **SRS v2.1** (`docs/SRS_v2.1.docx`), lược đồ cơ sở dữ liệu (`docs/schema.sql`) và đặc tả API (`docs/api-spec.md`).
- Không tự ý thay đổi hợp đồng API hoặc cấu trúc bảng khi chưa cập nhật tài liệu tương ứng.

## 2. Quy tắc CẤM Mock Data
- **Tuyệt đối KHÔNG hardcode mock data** trong mã nguồn chạy thật (cả Backend lẫn Frontend).
- Mọi màn hình và nghiệp vụ trên Frontend phải gọi **API thật** thông qua `frontend/src/api/axiosClient.js` và các module API tương ứng.
- Khi dữ liệu rỗng hoặc đang tải, bắt buộc hiển thị `EmptyState` / `LoadingState`, không chèn dữ liệu giả để che trạng thái rỗng.

## 3. Quy chuẩn Backend (Spring Boot / Java 21 / MySQL 8.0)
- **Kiến trúc phân lớp chuẩn**:
  - `config` → cấu hình bảo mật, CORS, AI Adapter, lịch chạy tự động.
  - `model` → JPA Entity (không trả trực tiếp Entity ra API).
  - `repository` → Spring Data JPA Repository.
  - `service` → toàn bộ logic nghiệp vụ.
  - `controller` → tiếp nhận request/validate DTO và gọi Service.
  - `dto/request` & `dto/response` → tách biệt hoàn toàn với Entity.
  - `exception` → xử lý lỗi tập trung qua `GlobalExceptionHandler`.
  - `util` → tiện ích thuần (`JwtUtil`, `PhoneMasker`, `OcrJsonParser`).
- **Giao dịch (`@Transactional`)**:
  - Bắt buộc dùng `@Transactional` (và khóa phù hợp khi cần) cho mọi nghiệp vụ thay đổi nhiều bảng hoặc nhạy cảm về dữ liệu: nhập/xuất kho, tạo/hoàn tất phiếu sửa chữa, trừ tồn kho vật tư, lập hóa đơn, thanh toán công nợ.
  - **Chống trừ âm tồn kho**: luôn kiểm tra số lượng tồn trước khi trừ và ném `BusinessException` nếu không đủ vật tư.
- **Kiểu dữ liệu tiền tệ & vật tư (`DECIMAL` / `BigDecimal`)**:
  - Trong MySQL: bắt buộc dùng `DECIMAL` cho mọi cột tiền tệ (`DECIMAL(15,2)`) và số lượng vật tư (`DECIMAL(12,3)`).
  - Trong Java: bắt buộc dùng `java.math.BigDecimal`, tuyệt đối không dùng `float` hoặc `double`.
- **Thiết kế mở rộng đa tiệm (`shop_id`)**:
  - Mọi bảng dữ liệu nghiệp vụ đều có `shop_id` tham chiếu đến `shops(id)`.
  - Mọi truy vấn ở tầng Service/Repository phải lọc theo `shop_id` của phiên đăng nhập để đảm bảo cô lập dữ liệu giữa các tiệm.
- **Bảo mật**:
  - Một vai trò nội bộ duy nhất `OWNER` xác thực bằng **BCrypt + JWT**.
  - Endpoint công khai `/api/public/warranty/**` chỉ phục vụ tra cứu bảo hành qua mã QR và **bắt buộc che SĐT/địa chỉ** khách hàng bằng `PhoneMasker`.
  - Không commit `.env`, mật khẩu, khóa JWT hay API key.
- **AI Adapter an toàn**:
  - Tách biệt qua cấu hình/adapter cho 2 tính năng: OCR tem máy (trả về JSON có kiểm tra hợp lệ) và soạn tin nhắn Zalo chăm sóc/nhắc bảo trì.
  - **Timeout cứng 5 giây** (`5000ms`), áp dụng giới hạn hạn mức ngày (`AI_DAILY_QUOTA`), và luôn có **fallback an toàn** (không làm gián đoạn nghiệp vụ chính khi AI lỗi hoặc hết hạn mức).

## 4. Quy chuẩn Frontend (React / Vite / Tailwind CSS)
- **Ưu tiên Mobile-First (`360px–430px`)**, thiết kế theo phong cách Super-App hiện đại (tương tự MoMo), thao tác một tay dễ dàng.
- Phân tách rõ 3 layout:
  - `HubLayout` (Trang chủ Hub, không có BottomNav).
  - `MainLayout` (Các màn hình nghiệp vụ, có BottomNav 5 tab).
  - `PublicLayout` (Trang tra cứu QR bảo hành công khai).
- Toàn bộ định dạng tiền tệ (VNĐ) và ngày giờ phải dùng tiện ích chung trong `src/utils/formatCurrency.js` và `src/utils/formatDate.js`.

## 5. Kiểm thử & Chất lượng
- Mọi thay đổi nghiệp vụ tính tiền, lãi/công nợ và trừ kho phải có Unit Test tương ứng trong `backend/src/test/java/com/hvac/manager/service/`.
- Không bỏ qua hoặc vô hiệu hóa test đang lỗi để làm xanh build.
