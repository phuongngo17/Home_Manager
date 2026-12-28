package com.hvac.manager.util;

import java.util.Arrays;
import java.util.stream.Collectors;

/**
 * Che thông tin nhạy cảm (SĐT, địa chỉ) khi hiển thị trên trang tra cứu QR bảo hành công khai.
 */
public final class PhoneMasker {

    private PhoneMasker() {
    }

    /**
     * Che phần giữa SĐT, ví dụ: "0908123679" -> "0908***679".
     */
    public static String maskPhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return "";
        }
        String digits = phone.trim().replaceAll("\\s+", "");
        int len = digits.length();
        if (len <= 4) {
            return "*".repeat(len);
        }
        if (len <= 7) {
            return digits.substring(0, 2) + "***" + digits.substring(len - 2);
        }
        return digits.substring(0, 4) + "***" + digits.substring(len - 3);
    }

    /**
     * Che phần chi tiết số nhà/tên đường ở đầu địa chỉ, giữ lại phần khu vực (phường/quận/tỉnh) nếu có.
     */
    public static String maskAddress(String address) {
        if (address == null || address.isBlank()) {
            return "";
        }
        String trimmed = address.trim();
        String[] parts = Arrays.stream(trimmed.split(","))
                .map(String::trim)
                .filter(p -> !p.isEmpty())
                .toArray(String[]::new);

        if (parts.length <= 1) {
            if (trimmed.length() <= 6) {
                return "***";
            }
            return "*** " + trimmed.substring(trimmed.length() - 6);
        }

        String visibleRegion = Arrays.stream(parts, 1, parts.length)
                .collect(Collectors.joining(", "));
        return "***, " + visibleRegion;
    }
}
