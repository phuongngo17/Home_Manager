package com.hvac.manager.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CustomerRequest(
        @NotBlank(message = "Tên khách hàng không được để trống")
        @Size(max = 120, message = "Tên khách hàng tối đa 120 ký tự")
        String name,

        @NotBlank(message = "Số điện thoại không được để trống")
        @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự")
        String phone,

        @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
        String address,

        @Pattern(regexp = "^(RETAIL|WHOLESALE)$", message = "Loại khách hàng chỉ chấp nhận RETAIL hoặc WHOLESALE")
        String customerType,

        String note
) {
}
