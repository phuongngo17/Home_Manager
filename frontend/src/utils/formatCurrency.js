export function formatVnd(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '0 đ';
  }
  const num = Math.round(Number(amount));
  return `${new Intl.NumberFormat('vi-VN').format(num)} đ`;
}

export function formatNumber(value, maxFractionDigits = 3) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '0';
  }
  return new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: maxFractionDigits,
  }).format(Number(value));
}
