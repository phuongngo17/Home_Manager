# HVAC Home Manager (v2.1)

Hệ thống Web Mobile-First **Quản lý Dịch vụ, Vật tư & Bảo hành Điện lạnh Gia đình** (`hvac-home-manager`).

## 1. Kiến trúc & Công nghệ

- **Backend**: Java 21, Spring Boot 3, Maven, MySQL 8.0, Spring Security (BCrypt + JWT), JPA/Hibernate.
  - Phân lớp chuẩn: `config`, `model`, `repository`, `service`, `controller`, `dto`, `exception`, `util`.
  - Sẵn sàng mở rộng đa tiệm qua `shop_id`.
  - Bảo mật 1 vai trò nội bộ `OWNER` + API công khai tra cứu QR bảo hành (`/api/public/warranty/**`, che SĐT & địa chỉ).
  - AI Adapter an toàn (OCR tem máy JSON & soạn tin Zalo, timeout 5s, giới hạn quota/ngày, có fallback).
- **Frontend**: React, Vite, Tailwind CSS, thiết kế Mobile-First (`360px–430px`) phong cách Super-App.
- **Database**: MySQL 8.0 (chạy local qua Docker Compose).

## 2. Cấu trúc Monorepo

```text
hvac-home-manager/
├── .env.example
├── .gitignore
├── AGENTS.md
├── README.md
├── docker-compose.yml
├── docs/          # SRS v2.1, schema.sql, api-spec.md, work-log.md, design/ (15 file HTML)
├── backend/       # Spring Boot (Java 21, Maven)
└── frontend/      # React (Vite + Tailwind CSS)
```

> **Lưu ý tài liệu SRS**: Đặt file tài liệu đặc tả chính thức vào `docs/SRS_v2.1.docx` (hiện đang là file giữ chỗ).

## 3. Hướng dẫn khởi chạy Local

### Bước 1: Cấu hình biến môi trường
Sao chép file mẫu và cập nhật mật khẩu, JWT secret, AI API key:

```bash
cp .env.example .env
```

### Bước 2: Khởi chạy MySQL 8.0 bằng Docker Compose

```bash
docker compose up -d
```

MySQL sẽ tự động nạp lược đồ từ `docs/schema.sql` ở lần khởi tạo đầu tiên.

### Bước 3: Khởi chạy Backend (Spring Boot)
Yêu cầu: **JDK 21** và **Maven 3.9+**.

```bash
cd backend
mvn spring-boot:run
```

Backend mặc định chạy tại `http://localhost:8080`.

### Bước 4: Khởi chạy Frontend (React + Vite)
Yêu cầu: **Node.js 20+**.

```bash
cd frontend
npm install
npm run dev
```

Frontend mặc định chạy tại `http://localhost:5173`.

## 4. Quy ước phát triển
Xem chi tiết tại [AGENTS.md](./AGENTS.md).
