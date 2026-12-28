package com.hvac.manager.dto.response;

import java.util.List;

public record ApplianceQrLookupResponse(
        ApplianceResponse appliance,
        CustomerResponse customer,
        List<RepairOrderResponse> repairHistory
) {
}
