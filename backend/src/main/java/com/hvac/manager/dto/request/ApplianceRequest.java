package com.hvac.manager.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ApplianceRequest(
        @NotNull(message = "Khách hàng không được để trống")
        Long customerId,

        @NotBlank(message = "Loại thiết bị không được để trống")
        @Size(max = 60, message = "Loại thiết bị tối đa 60 ký tự")
        String type,

        @Size(max = 80, message = "Hãng thiết bị tối đa 80 ký tự")
        String brand,

        @Size(max = 100, message = "Model tối đa 100 ký tự")
        String model,

        @Size(max = 50, message = "Công suất BTU tối đa 50 ký tự")
        String btu,

        @Size(max = 30, message = "Loại gas tối đa 30 ký tự")
        String gasType,

        @Size(max = 150, message = "Vị trí lắp đặt tối đa 150 ký tự")
        String location,

        @Size(max = 500, message = "Đường dẫn ảnh tối đa 500 ký tự")
        String photoUrl
) {
}
