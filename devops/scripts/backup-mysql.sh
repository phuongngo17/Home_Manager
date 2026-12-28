#!/usr/bin/env bash
set -euo pipefail

# =============================================================================
# Backup MySQL database for HVAC Home Manager v2.1
# Đọc cấu hình từ file .env ở thư mục gốc dự án (không hardcode mật khẩu).
# Cách dùng: ./devops/scripts/backup-mysql.sh [container_name]
# =============================================================================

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

CONTAINER_NAME="${1:-${MYSQL_CONTAINER_NAME:-hvac-prod-mysql}}"
DB_NAME="${DB_NAME:-hvac_home_manager}"
DB_USER="${DB_USER:-hvac_user}"
BACKUP_DIR="${BACKUP_DIR:-${PROJECT_ROOT}/backend/backups}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"

if [[ -z "${DB_PASSWORD:-}" ]]; then
  echo "[ERROR] Biến DB_PASSWORD chưa được thiết lập trong .env" >&2
  exit 1
fi

mkdir -p "${BACKUP_DIR}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_FILE="${BACKUP_DIR}/${DB_NAME}_${TIMESTAMP}.sql.gz"

echo "[INFO] Đang sao lưu cơ sở dữ liệu '${DB_NAME}' từ container '${CONTAINER_NAME}'..."

docker exec -e MYSQL_PWD="${DB_PASSWORD}" "${CONTAINER_NAME}" \
  mysqldump \
  --single-transaction \
  --quick \
  --routines \
  --triggers \
  --default-character-set=utf8mb4 \
  -u "${DB_USER}" "${DB_NAME}" | gzip > "${BACKUP_FILE}"

echo "[OK] Sao lưu hoàn tất: ${BACKUP_FILE}"

if [[ "${RETENTION_DAYS}" -gt 0 ]]; then
  find "${BACKUP_DIR}" -type f -name "${DB_NAME}_*.sql.gz" -mtime +"${RETENTION_DAYS}" -delete
fi
