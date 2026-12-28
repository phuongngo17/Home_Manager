package com.hvac.manager.service;

import com.hvac.manager.dto.response.PublicWarrantyResponse;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.*;
import com.hvac.manager.repository.*;
import com.hvac.manager.util.PhoneMasker;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class PublicWarrantyService {

    private final RepairOrderRepository repairOrderRepository;
    private final RepairOrderItemRepository repairOrderItemRepository;
    private final ApplianceRepository applianceRepository;
    private final AppointmentRepository appointmentRepository;
    private final CustomerRepository customerRepository;
    private final MaterialRepository materialRepository;
    private final ShopRepository shopRepository;

    public PublicWarrantyService(
            RepairOrderRepository repairOrderRepository,
            RepairOrderItemRepository repairOrderItemRepository,
            ApplianceRepository applianceRepository,
            AppointmentRepository appointmentRepository,
            CustomerRepository customerRepository,
            MaterialRepository materialRepository,
            ShopRepository shopRepository
    ) {
        this.repairOrderRepository = repairOrderRepository;
        this.repairOrderItemRepository = repairOrderItemRepository;
        this.applianceRepository = applianceRepository;
        this.appointmentRepository = appointmentRepository;
        this.customerRepository = customerRepository;
        this.materialRepository = materialRepository;
        this.shopRepository = shopRepository;
    }

    @Transactional(readOnly = true)
    public PublicWarrantyResponse lookupByUuid(String warrantyUuid) {
        RepairOrder order = repairOrderRepository.findByWarrantyUuid(warrantyUuid.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu bảo hành với mã QR này"));

        Shop shop = shopRepository.findById(order.getShopId()).orElse(null);
        Appliance appliance = order.getApplianceId() != null
                ? applianceRepository.findByIdAndShopId(order.getApplianceId(), order.getShopId()).orElse(null)
                : null;

        Long customerId = null;
        if (appliance != null) {
            customerId = appliance.getCustomerId();
        } else if (order.getAppointmentId() != null) {
            customerId = appointmentRepository.findByIdAndShopId(order.getAppointmentId(), order.getShopId())
                    .map(Appointment::getCustomerId)
                    .orElse(null);
        }

        Customer customer = customerId != null
                ? customerRepository.findByIdAndShopId(customerId, order.getShopId()).orElse(null)
                : null;

        LocalDate baseDate = order.getCompletedAt() != null
                ? order.getCompletedAt().toLocalDate()
                : (order.getCreatedAt() != null ? order.getCreatedAt().toLocalDate() : LocalDate.now());
        LocalDate today = LocalDate.now();

        List<PublicWarrantyResponse.WarrantyItem> items = repairOrderItemRepository.findByOrderId(order.getId())
                .stream()
                .map(item -> {
                    Material material = materialRepository.findByIdAndShopId(item.getMaterialId(), order.getShopId()).orElse(null);
                    int months = item.getWarrantyMonths() != null ? item.getWarrantyMonths() : 0;
                    LocalDate endDate = months > 0 ? baseDate.plusMonths(months) : null;
                    boolean underWarranty = endDate != null && !today.isAfter(endDate);
                    return new PublicWarrantyResponse.WarrantyItem(
                            material != null ? material.getName() : "Vật tư #" + item.getMaterialId(),
                            material != null ? material.getUnit() : "",
                            item.getQty(),
                            months,
                            endDate,
                            underWarranty
                    );
                })
                .toList();

        PublicWarrantyResponse.ApplianceSummary applianceSummary = appliance != null
                ? new PublicWarrantyResponse.ApplianceSummary(
                        appliance.getType(),
                        appliance.getBrand(),
                        appliance.getModel(),
                        appliance.getBtu(),
                        appliance.getGasType(),
                        appliance.getLocation()
                )
                : null;

        return new PublicWarrantyResponse(
                order.getWarrantyUuid(),
                shop != null ? shop.getName() : "",
                shop != null ? shop.getPhone() : null,
                customer != null ? customer.getName() : "",
                customer != null ? PhoneMasker.maskPhone(customer.getPhone()) : "",
                customer != null ? PhoneMasker.maskAddress(customer.getAddress()) : "",
                applianceSummary,
                order.getStatus(),
                order.getTotalAmount(),
                order.getCompletedAt(),
                order.getCreatedAt(),
                items
        );
    }
}
