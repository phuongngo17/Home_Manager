#!/usr/bin/env bash
set -euo pipefail

# =============================================================================
# Restore MySQL database for HVAC Home Manager v2.1
# Đọc cấu hình từ file .env ở thư mục gốc dự án (không hardcode mật khẩu).
# Cách dùng: ./devops/scripts/restore-mysql.sh <path_to_backup.sql_or_.sql.gz> [container_name]
# =============================================================================

if [[ $# -lt 1 ]]; then
  echo "Cách dùng: $0 <path_to_backup.sql|.sql.gz> [container_name]" >&2
  exit 1
fi

BACKUP_FILE="$1"
if [[ ! -f "${BACKUP_FILE}" ]]; then
  echo "[ERROR] Không tìm thấy file backup: ${BACKUP_FILE}" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
ENV_FILE="${PROJECT_ROOT}/.env"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "[ERROR] Không tìm thấy file .env tại ${ENV_FILE}" >&2
  exit 1
fi

set -a
# shellcheck source=/dev/null
source "${ENV_FILE}"
set +a

CONTAINER_NAME="${2:-${MYSQL_CONTAINER_NAME:-hvac-prod-mysql}}"
DB_NAME="${DB_NAME:-hvac_home_manager}"
DB_USER="${DB_USER:-hvac_user}"

if [[ -z "${DB_PASSWORD:-}" ]]; then
  echo "[ERROR] Biến DB_PASSWORD chưa được thiết lập trong .env" >&2
  exit 1
fi

echo "[WARNING] Thao tác này sẽ ghi đè dữ liệu của database '${DB_NAME}' trong container '${CONTAINER_NAME}'."
read -r -p "Nhập 'RESTORE' để xác nhận tiếp tục: " CONFIRM
if [[ "${CONFIRM}" != "RESTORE" ]]; then
  echo "[INFO] Đã hủy khôi phục."
  exit 0
fi

echo "[INFO] Đang khôi phục từ '${BACKUP_FILE}'..."

if [[ "${BACKUP_FILE}" == *.gz ]]; then
  gunzip -c "${BACKUP_FILE}" | docker exec -i -e MYSQL_PWD="${DB_PASSWORD}" "${CONTAINER_NAME}" \
    mysql --default-character-set=utf8mb4 -u "${DB_USER}" "${DB_NAME}"
else
  docker exec -i -e MYSQL_PWD="${DB_PASSWORD}" "${CONTAINER_NAME}" \
    mysql --default-character-set=utf8mb4 -u "${DB_USER}" "${DB_NAME}" < "${BACKUP_FILE}"
fi

echo "[OK] Khôi phục cơ sở dữ liệu '${DB_NAME}' thành công."
