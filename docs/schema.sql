-- =============================================================================
-- HVAC Home Manager v2.1 - MySQL 8.0 Database Schema & Minimal Seed Data
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- Multi-shop SaaS-ready (shop_id) | Single internal role: OWNER
-- Money: DECIMAL(15,2) | Material Qty: DECIMAL(10,3)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS hvac_home_manager
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hvac_home_manager;

-- =============================================================================
-- 1. SHOPS (Sẵn sàng mở rộng đa tiệm - mặc định id = 1 cho gia đình)
-- =============================================================================
CREATE TABLE IF NOT EXISTS shops (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NULL,
  address VARCHAR(255) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_shops_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 2. USERS (Chỉ 1 vai trò nội bộ OWNER, mật khẩu BCrypt)
-- =============================================================================
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  username VARCHAR(60) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'OWNER',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_username (username),
  KEY idx_users_shop_id (shop_id),
  KEY idx_users_phone (phone),
  CONSTRAINT chk_users_role CHECK (role = 'OWNER'),
  CONSTRAINT fk_users_shop FOREIGN KEY (shop_id) REFERENCES shops (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 3. CUSTOMERS (UNIQUE SĐT trong phạm vi từng tiệm)
-- =============================================================================
CREATE TABLE IF NOT EXISTS customers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address VARCHAR(255) NULL,
  customer_type VARCHAR(20) NOT NULL DEFAULT 'RETAIL',
  note TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_customers_shop_phone (shop_id, phone),
  KEY idx_customers_phone (phone),
  KEY idx_customers_shop_name (shop_id, name),
  CONSTRAINT chk_customers_type CHECK (customer_type IN ('RETAIL', 'WHOLESALE')),
  CONSTRAINT fk_customers_shop FOREIGN KEY (shop_id) REFERENCES shops (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 4. APPLIANCES (Thiết bị khách hàng + mã QR UUID công khai)
-- =============================================================================
CREATE TABLE IF NOT EXISTS appliances (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  customer_id BIGINT UNSIGNED NOT NULL,
  qr_code CHAR(36) NOT NULL,
  type VARCHAR(60) NOT NULL,
  brand VARCHAR(80) NULL,
  model VARCHAR(100) NULL,
  btu VARCHAR(50) NULL,
  gas_type VARCHAR(30) NULL,
  location VARCHAR(150) NULL,
  photo_url VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_appliances_qr_code (qr_code),
  KEY idx_appliances_shop_id (shop_id),
  KEY idx_appliances_customer_id (customer_id),
  CONSTRAINT fk_appliances_shop FOREIGN KEY (shop_id) REFERENCES shops (id),
  CONSTRAINT fk_appliances_customer FOREIGN KEY (customer_id) REFERENCES customers (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 5. SERVICE_CATALOG (Danh mục dịch vụ chuẩn - có soft-delete is_active)
-- =============================================================================
CREATE TABLE IF NOT EXISTS service_catalog (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(150) NOT NULL,
  unit VARCHAR(30) NOT NULL,
  default_price DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_service_catalog_shop_active (shop_id, is_active),
  KEY idx_service_catalog_shop_name (shop_id, name),
  CONSTRAINT chk_service_catalog_price CHECK (default_price >= 0),
  CONSTRAINT fk_service_catalog_shop FOREIGN KEY (shop_id) REFERENCES shops (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 6. MATERIALS (Kho vật tư - DECIMAL(10,3), chống trừ âm, soft-delete)
-- =============================================================================
CREATE TABLE IF NOT EXISTS materials (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(150) NOT NULL,
  unit VARCHAR(30) NOT NULL,
  stock_qty DECIMAL(10,3) NOT NULL DEFAULT 0.000,
  min_stock DECIMAL(10,3) NOT NULL DEFAULT 0.000,
  avg_cost DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  default_sale_price DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_materials_shop_active (shop_id, is_active),
  KEY idx_materials_shop_name (shop_id, name),
  CONSTRAINT chk_materials_stock_non_negative CHECK (stock_qty >= 0),
  CONSTRAINT chk_materials_min_stock_non_negative CHECK (min_stock >= 0),
  CONSTRAINT chk_materials_avg_cost_non_negative CHECK (avg_cost >= 0),
  CONSTRAINT chk_materials_sale_price_non_negative CHECK (default_sale_price >= 0),
  CONSTRAINT fk_materials_shop FOREIGN KEY (shop_id) REFERENCES shops (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 7. STOCK_IN_LOGS (Nhật ký nhập kho vật tư)
-- =============================================================================
CREATE TABLE IF NOT EXISTS stock_in_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  material_id BIGINT UNSIGNED NOT NULL,
  qty DECIMAL(10,3) NOT NULL,
  unit_cost DECIMAL(15,2) NOT NULL,
  supplier VARCHAR(150) NULL,
  note VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_stock_in_logs_shop_created (shop_id, created_at),
  KEY idx_stock_in_logs_material_id (material_id),
  CONSTRAINT chk_stock_in_logs_qty CHECK (qty > 0),
  CONSTRAINT chk_stock_in_logs_unit_cost CHECK (unit_cost >= 0),
  CONSTRAINT fk_stock_in_logs_shop FOREIGN KEY (shop_id) REFERENCES shops (id),
  CONSTRAINT fk_stock_in_logs_material FOREIGN KEY (material_id) REFERENCES materials (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 8. APPOINTMENTS (Lịch hẹn khảo sát / sửa chữa / vệ sinh)
-- =============================================================================
CREATE TABLE IF NOT EXISTS appointments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  customer_id BIGINT UNSIGNED NOT NULL,
  handled_by BIGINT UNSIGNED NULL,
  scheduled_at DATETIME NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING_SURVEY',
  quote_note TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_appointments_shop_scheduled (shop_id, scheduled_at),
  KEY idx_appointments_shop_status (shop_id, status),
  KEY idx_appointments_customer_id (customer_id),
  KEY idx_appointments_handled_by (handled_by),
  CONSTRAINT chk_appointments_status CHECK (
    status IN (
      'PENDING_SURVEY',
      'PENDING_QUOTE',
      'WAITING_PARTS',
      'IN_PROGRESS',
      'COMPLETED',
      'CANCELLED'
    )
  ),
  CONSTRAINT fk_appointments_shop FOREIGN KEY (shop_id) REFERENCES shops (id),
  CONSTRAINT fk_appointments_customer FOREIGN KEY (customer_id) REFERENCES customers (id),
  CONSTRAINT fk_appointments_handled_by FOREIGN KEY (handled_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 9. REPAIR_ORDERS (Phiếu sửa chữa & tra cứu bảo hành QR qua warranty_uuid)
-- =============================================================================
CREATE TABLE IF NOT EXISTS repair_orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  appointment_id BIGINT UNSIGNED NULL,
  appliance_id BIGINT UNSIGNED NULL,
  handled_by BIGINT UNSIGNED NULL,
  labor_fee DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  material_fee DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  extra_fee DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  paid_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  payment_method VARCHAR(20) NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'IN_PROGRESS',
  warranty_uuid CHAR(36) NOT NULL,
  completed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_repair_orders_warranty_uuid (warranty_uuid),
  KEY idx_repair_orders_shop_status (shop_id, status),
  KEY idx_repair_orders_appointment_id (appointment_id),
  KEY idx_repair_orders_appliance_id (appliance_id),
  KEY idx_repair_orders_handled_by (handled_by),
  KEY idx_repair_orders_completed_at (shop_id, completed_at),
  CONSTRAINT chk_repair_orders_payment_method CHECK (
    payment_method IS NULL OR payment_method IN ('CASH', 'TRANSFER')
  ),
  CONSTRAINT chk_repair_orders_amounts CHECK (
    labor_fee >= 0 AND material_fee >= 0 AND extra_fee >= 0
    AND total_amount >= 0 AND paid_amount >= 0
  ),
  CONSTRAINT fk_repair_orders_shop FOREIGN KEY (shop_id) REFERENCES shops (id),
  CONSTRAINT fk_repair_orders_appointment FOREIGN KEY (appointment_id) REFERENCES appointments (id),
  CONSTRAINT fk_repair_orders_appliance FOREIGN KEY (appliance_id) REFERENCES appliances (id),
  CONSTRAINT fk_repair_orders_handled_by FOREIGN KEY (handled_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 10. REPAIR_ORDER_ITEMS (Chi tiết vật tư tiêu hao & snapshot giá vốn)
-- =============================================================================
CREATE TABLE IF NOT EXISTS repair_order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  material_id BIGINT UNSIGNED NOT NULL,
  qty DECIMAL(10,3) NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  unit_cost_snapshot DECIMAL(15,2) NOT NULL,
  warranty_months INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_repair_order_items_order_id (order_id),
  KEY idx_repair_order_items_material_id (material_id),
  CONSTRAINT chk_repair_order_items_qty CHECK (qty > 0),
  CONSTRAINT chk_repair_order_items_prices CHECK (unit_price >= 0 AND unit_cost_snapshot >= 0),
  CONSTRAINT chk_repair_order_items_warranty CHECK (warranty_months >= 0),
  CONSTRAINT fk_repair_order_items_order FOREIGN KEY (order_id) REFERENCES repair_orders (id) ON DELETE CASCADE,
  CONSTRAINT fk_repair_order_items_material FOREIGN KEY (material_id) REFERENCES materials (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 11. INVOICES (Hóa đơn thanh toán & theo dõi công nợ)
-- =============================================================================
CREATE TABLE IF NOT EXISTS invoices (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  invoice_code VARCHAR(50) NOT NULL,
  customer_id BIGINT UNSIGNED NOT NULL,
  total_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  paid_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  status VARCHAR(20) NOT NULL DEFAULT 'UNPAID',
  due_date DATE NULL,
  note TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_invoices_invoice_code (invoice_code),
  KEY idx_invoices_shop_status (shop_id, status),
  KEY idx_invoices_shop_due_date (shop_id, due_date),
  KEY idx_invoices_customer_id (customer_id),
  CONSTRAINT chk_invoices_status CHECK (status IN ('UNPAID', 'PARTIAL', 'PAID')),
  CONSTRAINT chk_invoices_amounts CHECK (total_amount >= 0 AND paid_amount >= 0),
  CONSTRAINT fk_invoices_shop FOREIGN KEY (shop_id) REFERENCES shops (id),
  CONSTRAINT fk_invoices_customer FOREIGN KEY (customer_id) REFERENCES customers (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 12. INVOICE_ITEMS (Chi tiết dòng hóa đơn)
-- =============================================================================
CREATE TABLE IF NOT EXISTS invoice_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invoice_id BIGINT UNSIGNED NOT NULL,
  description VARCHAR(255) NOT NULL,
  qty DECIMAL(10,3) NOT NULL DEFAULT 1.000,
  unit VARCHAR(30) NULL,
  unit_price DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  line_total DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (id),
  KEY idx_invoice_items_invoice_id (invoice_id),
  CONSTRAINT chk_invoice_items_qty CHECK (qty > 0),
  CONSTRAINT chk_invoice_items_prices CHECK (unit_price >= 0 AND line_total >= 0),
  CONSTRAINT fk_invoice_items_invoice FOREIGN KEY (invoice_id) REFERENCES invoices (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 13. OPERATING_EXPENSES (Chi phí vận hành tiệm)
-- =============================================================================
CREATE TABLE IF NOT EXISTS operating_expenses (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  expense_date DATE NOT NULL,
  note TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_operating_expenses_shop_date (shop_id, expense_date),
  CONSTRAINT chk_operating_expenses_amount CHECK (amount >= 0),
  CONSTRAINT fk_operating_expenses_shop FOREIGN KEY (shop_id) REFERENCES shops (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 14. STATIC_ERROR_CODES (Kho tra cứu mã lỗi điều hòa phổ biến)
-- =============================================================================
CREATE TABLE IF NOT EXISTS static_error_codes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  brand VARCHAR(80) NOT NULL,
  code VARCHAR(30) NOT NULL,
  symptom VARCHAR(255) NOT NULL,
  cause TEXT NULL,
  check_guide TEXT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_static_error_codes_brand_code (brand, code),
  KEY idx_static_error_codes_brand (brand),
  KEY idx_static_error_codes_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 15. NOTIFICATIONS (Thông báo lịch hẹn, công nợ, tồn kho thấp, bảo hành)
-- =============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  type VARCHAR(20) NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  reference_id BIGINT UNSIGNED NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_notifications_shop_read (shop_id, is_read, created_at),
  KEY idx_notifications_shop_type (shop_id, type),
  CONSTRAINT chk_notifications_type CHECK (
    type IN ('APPOINTMENT', 'DEBT', 'LOW_STOCK', 'WARRANTY')
  ),
  CONSTRAINT fk_notifications_shop FOREIGN KEY (shop_id) REFERENCES shops (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 16. AI_USAGE_LOGS (Theo dõi hạn mức & fallback của AI Adapter)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ai_usage_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  shop_id BIGINT UNSIGNED NOT NULL,
  feature VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ai_usage_logs_shop_created (shop_id, created_at),
  KEY idx_ai_usage_logs_shop_feature (shop_id, feature, status),
  CONSTRAINT chk_ai_usage_logs_feature CHECK (feature IN ('OCR', 'ZALO_DRAFT')),
  CONSTRAINT chk_ai_usage_logs_status CHECK (status IN ('SUCCESS', 'FALLBACK', 'ERROR')),
  CONSTRAINT fk_ai_usage_logs_shop FOREIGN KEY (shop_id) REFERENCES shops (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SEED DỮ LIỆU NỀN TỐI THIỂU (KHÔNG SEED MOCK DATA NGHIỆP VỤ)
-- =============================================================================

-- 1. Tiệm mặc định của gia đình (id = 1)
INSERT IGNORE INTO shops (id, name, phone, address, is_active)
VALUES (1, 'Điện lạnh Gia đình', NULL, NULL, TRUE);

-- 2. Tài khoản OWNER mẫu
-- [CẢNH BÁO BẢO MẬT] BẮT BUỘC đổi mật khẩu thật và cập nhật password_hash BCrypt mới
-- trước khi đưa vào sử dụng thực tế!
INSERT IGNORE INTO users (id, shop_id, username, password_hash, full_name, phone, role, is_active)
VALUES (
  1,
  1,
  'owner',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'Chủ tiệm Điện lạnh Gia đình',
  NULL,
  'OWNER',
  TRUE
);

-- 3. 10 mã lỗi điều hòa phổ biến (Daikin, Panasonic, LG, Casper)
INSERT IGNORE INTO static_error_codes (brand, code, symptom, cause, check_guide) VALUES
  ('Daikin', 'U4', 'Mất tín hiệu truyền thông giữa dàn lạnh và dàn nóng', 'Đứt/lỏng dây tín hiệu, nguồn dàn nóng không có điện, hoặc lỗi bo mạch dàn nóng/dàn lạnh.', 'Kiểm tra aptomat, đo thông mạch dây tín hiệu 1-2-3, kiểm tra điện áp DC giao tiếp giữa 2 bo.'),
  ('Daikin', 'U0', 'Máy lạnh kém lạnh, báo thiếu gas hoặc tắc nghẽn đường ống', 'Rò rỉ gas tại rắc co/dàn, van tiết lưu kẹt hoặc cảm biến nhiệt độ dàn sai trị số.', 'Đo áp suất gas, kiểm tra rò rỉ tại các đầu nối loe, kiểm tra dòng làm việc của block.'),
  ('Daikin', 'A6', 'Quạt dàn lạnh không quay hoặc báo lỗi quá tải motor quạt', 'Kẹt cánh quạt, hỏng motor quạt dàn lạnh, lỏng giắc cắm hoặc hỏng mạch điều khiển quạt.', 'Quay thử lồng sóc bằng tay, kiểm tra giắc motor quạt trên bo dàn lạnh và đo điện áp cấp quạt.'),
  ('Panasonic', 'H11', 'Lỗi đường truyền dữ liệu giữa dàn lạnh và dàn nóng', 'Dây kết nối bị đứt/oxy hóa, sai thứ tự dây hoặc bo dàn nóng không hoạt động.', 'Kiểm tra dây liên kết dàn lạnh - dàn nóng, đo điện áp nguồn cấp dàn nóng và kiểm tra cầu chì bo.'),
  ('Panasonic', 'F91', 'Lỗi chu trình làm lạnh bất thường (thiếu gas/block không chạy)', 'Rò rỉ gas nghiêm trọng, tắc ẩm/cáp, hoặc máy nén hoạt động nhưng không nén.', 'Đo áp suất hút, kẹp dòng máy nén, kiểm tra nhiệt độ ống đẩy và tìm điểm xì gas.'),
  ('Panasonic', 'H97', 'Lỗi motor quạt dàn nóng bị kẹt hoặc không quay', 'Cánh quạt dàn nóng bị vật cản, hỏng motor DC quạt hoặc lỗi bo dàn nóng.', 'Ngắt nguồn, kiểm tra trục quạt dàn nóng có kẹt không, đo cuộn dây/giắc motor quạt.'),
  ('LG', 'CH05', 'Lỗi giao tiếp tín hiệu giữa dàn lạnh và dàn nóng', 'Lỏng/đứt dây tín hiệu, nhiễu đường truyền hoặc lỗi mạch giao tiếp trên bo.', 'Kiểm tra đầu cốt nối dây tín hiệu, đo điện áp xung giao tiếp giữa chân dây tín hiệu và dây trung tính.'),
  ('LG', 'CH21', 'Lỗi quá dòng DC Peak / mạch công suất IPM máy nén', 'Block kẹt cơ, dàn nóng quá bẩn tản nhiệt kém, điện áp lưới yếu hoặc hỏng bo biến tần.', 'Vệ sinh dàn nóng, kiểm tra điện áp nguồn, đo điện trở 3 pha cuộn dây block (U-V-W).'),
  ('Casper', 'E3', 'Lỗi cảm biến nhiệt độ dàn lạnh hoặc mất phản hồi tốc độ quạt dàn lạnh', 'Đứt/tuột giắc cảm biến ống đồng dàn lạnh, hoặc hỏng tụ/motor quạt dàn lạnh.', 'Tháo mặt nạ kiểm tra giắc cảm biến nhiệt độ dàn, đo trị số điện trở cảm biến và kiểm tra tụ quạt.'),
  ('Casper', 'E4', 'Lỗi bảo vệ quá nhiệt dàn nóng hoặc lỗi cảm biến nhiệt độ dàn nóng', 'Dàn nóng bẩn bí gió, quạt dàn nóng yếu/không quay, thiếu gas hoặc sai trị số cảm biến.', 'Kiểm tra quạt dàn nóng, vệ sinh lưới tản nhiệt, đo áp suất gas và kiểm tra cảm biến dàn nóng.');

-- 4. 6 dịch vụ chuẩn mẫu cho tiệm mặc định (shop_id = 1)
INSERT IGNORE INTO service_catalog (id, shop_id, name, unit, default_price, is_active) VALUES
  (1, 1, 'Vệ sinh bảo dưỡng điều hòa treo tường (1-2HP)', 'Máy', 150000.00, TRUE),
  (2, 1, 'Nạp gas R32 bổ sung', 'Lần', 250000.00, TRUE),
  (3, 1, 'Nạp gas R410A bổ sung', 'Lần', 300000.00, TRUE),
  (4, 1, 'Tháo lắp điều hòa treo tường', 'Bộ', 400000.00, TRUE),
  (5, 1, 'Kiểm tra & xử lý chảy nước dàn lạnh', 'Lần', 150000.00, TRUE),
  (6, 1, 'Thay tụ kích block / quạt dàn nóng', 'Lần', 250000.00, TRUE);
