package com.hvac.manager.service;

import com.hvac.manager.dto.request.ApplianceRequest;
import com.hvac.manager.dto.response.ApplianceQrLookupResponse;
import com.hvac.manager.dto.response.ApplianceResponse;
import com.hvac.manager.dto.response.CustomerResponse;
import com.hvac.manager.dto.response.RepairOrderResponse;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.Appliance;
import com.hvac.manager.model.Customer;
import com.hvac.manager.repository.ApplianceRepository;
import com.hvac.manager.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ApplianceService {

    private final ApplianceRepository applianceRepository;
    private final CustomerRepository customerRepository;
    private final RepairOrderService repairOrderService;

    public ApplianceService(
            ApplianceRepository applianceRepository,
            CustomerRepository customerRepository,
            RepairOrderService repairOrderService
    ) {
        this.applianceRepository = applianceRepository;
        this.customerRepository = customerRepository;
        this.repairOrderService = repairOrderService;
    }

    @Transactional
    public ApplianceResponse create(Long shopId, ApplianceRequest request) {
        if (customerRepository.findByIdAndShopId(request.customerId(), shopId).isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng");
        }

        Appliance appliance = Appliance.builder()
                .shopId(shopId)
                .customerId(request.customerId())
                .qrCode(UUID.randomUUID().toString())
                .type(request.type().trim())
                .brand(request.brand() != null ? request.brand().trim() : null)
                .model(request.model() != null ? request.model().trim() : null)
                .btu(request.btu() != null ? request.btu().trim() : null)
                .gasType(request.gasType() != null ? request.gasType().trim() : null)
                .location(request.location() != null ? request.location().trim() : null)
                .photoUrl(request.photoUrl() != null ? request.photoUrl().trim() : null)
                .build();

        return ApplianceResponse.from(applianceRepository.save(appliance));
    }

    @Transactional(readOnly = true)
    public ApplianceQrLookupResponse lookupByQrCode(Long shopId, String qrCode) {
        Appliance appliance = applianceRepository.findByQrCodeAndShopId(qrCode.trim(), shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thiết bị với mã QR này"));

        Customer customer = customerRepository.findByIdAndShopId(appliance.getCustomerId(), shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng của thiết bị"));

        List<RepairOrderResponse> history = repairOrderService.getRepairHistoryByAppliance(shopId, appliance.getId());

        return new ApplianceQrLookupResponse(
                ApplianceResponse.from(appliance),
                CustomerResponse.from(customer),
                history
        );
    }
}
