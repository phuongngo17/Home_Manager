# API Specification — HVAC Home Manager v2.1

> Tài liệu khung danh sách các nhóm REST API. Sẽ bổ sung chi tiết request/response DTO theo từng Sprint bám sát `docs/SRS_v2.1.docx`.

## Quy ước chung
- Base URL: `/api`
- Xác thực nội bộ: `Authorization: Bearer <JWT>` (vai trò `OWNER`).
- Ngoại lệ công khai (không cần JWT): `/api/auth/**` và `/api/public/warranty/**`.
- Tiền tệ & số lượng vật tư: biểu diễn chính xác (`BigDecimal` / `DECIMAL`).

## Danh sách nhóm Endpoint

| Nhóm | Prefix | Quyền truy cập | Ghi chú |
| --- | --- | --- | --- |
| Xác thực | `/api/auth` | Public / OWNER | Đăng nhập, thông tin phiên |
| Khách hàng | `/api/customers` | OWNER | Quản lý hồ sơ khách hàng |
| Thiết bị | `/api/appliances` | OWNER | Quản lý thiết bị & mã QR bảo hành |
| Kho vật tư | `/api/materials` | OWNER | Quản lý tồn kho, nhập kho |
| Lịch hẹn | `/api/appointments` | OWNER | Quản lý lịch hẹn dịch vụ |
| Phiếu sửa chữa | `/api/repair-orders` | OWNER | Tạo/hoàn tất phiếu, trừ kho `@Transactional` |
| Hóa đơn | `/api/invoices` | OWNER | Xuất hóa đơn, ghi nhận thanh toán & công nợ |
| Báo cáo tài chính | `/api/reports` | OWNER | Doanh thu, chi phí, lợi nhuận, công nợ |
| Thông báo | `/api/notifications` | OWNER | Cảnh báo tồn kho, lịch hẹn, nhắc bảo trì |
| Tra cứu mã lỗi | `/api/error-codes` | OWNER | Tra cứu mã lỗi tĩnh theo hãng/thiết bị |
| AI Adapter | `/api/ai` | OWNER | OCR tem máy (JSON) & soạn tin Zalo (timeout 5s, fallback) |
| Bảo hành QR công khai | `/api/public/warranty` | Public | Tra cứu lịch sử bảo hành, **che SĐT & địa chỉ** |
