package com.hvac.manager.service;

import com.hvac.manager.dto.response.ExpiringWarrantyResponse;
import com.hvac.manager.dto.response.MaintenanceReminderResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.model.*;
import com.hvac.manager.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class ReminderService {

    private final ApplianceRepository applianceRepository;
    private final CustomerRepository customerRepository;
    private final RepairOrderRepository repairOrderRepository;
    private final RepairOrderItemRepository repairOrderItemRepository;
    private final MaterialRepository materialRepository;
    private final AppointmentRepository appointmentRepository;

    public ReminderService(
            ApplianceRepository applianceRepository,
            CustomerRepository customerRepository,
            RepairOrderRepository repairOrderRepository,
            RepairOrderItemRepository repairOrderItemRepository,
            MaterialRepository materialRepository,
            AppointmentRepository appointmentRepository
    ) {
        this.applianceRepository = applianceRepository;
        this.customerRepository = customerRepository;
        this.repairOrderRepository = repairOrderRepository;
        this.repairOrderItemRepository = repairOrderItemRepository;
        this.materialRepository = materialRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional(readOnly = true)
    public List<MaintenanceReminderResponse> getMaintenanceReminders(Long shopId, int months) {
        if (months < 1) {
            throw new BusinessException("Số tháng nhắc bảo dưỡng phải từ 1 trở lên");
        }

        LocalDate today = LocalDate.now();
        LocalDate cutoffDate = today.minusMonths(months);

        List<Appliance> appliances = applianceRepository.findByShopIdOrderByCreatedAtDesc(shopId);
        List<RepairOrder> activeOrders = repairOrderRepository.findAllActiveByShopId(shopId);

        Map<Long, LocalDate> latestServiceByAppliance = new HashMap<>();
        for (RepairOrder order : activeOrders) {
            if (order.getApplianceId() == null) {
                continue;
            }
            LocalDateTime serviceDt = order.getCompletedAt() != null ? order.getCompletedAt() : order.getCreatedAt();
            if (serviceDt == null) {
                continue;
            }
            LocalDate serviceDate = serviceDt.toLocalDate();
            latestServiceByAppliance.merge(order.getApplianceId(), serviceDate, (oldVal, newVal) ->
                    newVal.isAfter(oldVal) ? newVal : oldVal);
        }

        List<MaintenanceReminderResponse> results = new ArrayList<>();
        for (Appliance appliance : appliances) {
            LocalDate lastService = latestServiceByAppliance.get(appliance.getId());
            LocalDate referenceDate = lastService != null
                    ? lastService
                    : (appliance.getCreatedAt() != null ? appliance.getCreatedAt().toLocalDate() : today);

            if (!referenceDate.isAfter(cutoffDate)) {
                Customer customer = customerRepository.findByIdAndShopId(appliance.getCustomerId(), shopId).orElse(null);
                long monthsElapsed = Math.max(months, ChronoUnit.MONTHS.between(referenceDate, today));
                results.add(new MaintenanceReminderResponse(
                        appliance.getCustomerId(),
                        customer != null ? customer.getName() : "",
                        customer != null ? customer.getPhone() : "",
                        appliance.getId(),
                        buildApplianceName(appliance),
                        lastService,
                        monthsElapsed
                ));
            }
        }

        results.sort(Comparator.comparingLong(MaintenanceReminderResponse::monthsSinceLastService).reversed());
        return results;
    }

    @Transactional(readOnly = true)
    public List<ExpiringWarrantyResponse> getExpiringWarranties(Long shopId, int days) {
        if (days < 0) {
            throw new BusinessException("Số ngày tra cứu bảo hành không được âm");
        }

        LocalDate today = LocalDate.now();
        LocalDate horizon = today.plusDays(days);

        List<RepairOrder> activeOrders = repairOrderRepository.findAllActiveByShopId(shopId);
        if (activeOrders.isEmpty()) {
            return List.of();
        }

        List<Long> orderIds = activeOrders.stream().map(RepairOrder::getId).toList();
        List<RepairOrderItem> allItems = repairOrderItemRepository.findByOrderIdIn(orderIds);
        Map<Long, List<RepairOrderItem>> itemsByOrder = new HashMap<>();
        for (RepairOrderItem item : allItems) {
            itemsByOrder.computeIfAbsent(item.getOrderId(), k -> new ArrayList<>()).add(item);
        }

        List<ExpiringWarrantyResponse> results = new ArrayList<>();
        for (RepairOrder order : activeOrders) {
            List<RepairOrderItem> items = itemsByOrder.getOrDefault(order.getId(), List.of());
            if (items.isEmpty()) {
                continue;
            }
            LocalDate baseDate = order.getCompletedAt() != null
                    ? order.getCompletedAt().toLocalDate()
                    : (order.getCreatedAt() != null ? order.getCreatedAt().toLocalDate() : today);

            for (RepairOrderItem item : items) {
                int months = item.getWarrantyMonths() != null ? item.getWarrantyMonths() : 0;
                if (months <= 0) {
                    continue;
                }
                LocalDate endDate = baseDate.plusMonths(months);
                if (!endDate.isBefore(today) && !endDate.isAfter(horizon)) {
                    Appliance appliance = order.getApplianceId() != null
                            ? applianceRepository.findByIdAndShopId(order.getApplianceId(), shopId).orElse(null)
                            : null;
                    Long customerId = appliance != null ? appliance.getCustomerId() : null;
                    if (customerId == null && order.getAppointmentId() != null) {
                        customerId = appointmentRepository.findByIdAndShopId(order.getAppointmentId(), shopId)
                                .map(Appointment::getCustomerId)
                                .orElse(null);
                    }
                    Customer customer = customerId != null
                            ? customerRepository.findByIdAndShopId(customerId, shopId).orElse(null)
                            : null;
                    Material material = materialRepository.findByIdAndShopId(item.getMaterialId(), shopId).orElse(null);

                    long daysRemaining = ChronoUnit.DAYS.between(today, endDate);
                    results.add(new ExpiringWarrantyResponse(
                            order.getId(),
                            order.getWarrantyUuid(),
                            customerId,
                            customer != null ? customer.getName() : "",
                            customer != null ? customer.getPhone() : "",
                            appliance != null ? appliance.getId() : null,
                            appliance != null ? buildApplianceName(appliance) : "",
                            material != null ? material.getName() : "Vật tư #" + item.getMaterialId(),
                            months,
                            endDate,
                            daysRemaining
                    ));
                }
            }
        }

        results.sort(Comparator.comparing(ExpiringWarrantyResponse::warrantyEndDate));
        return results;
    }

    private String buildApplianceName(Appliance a) {
        StringBuilder sb = new StringBuilder(a.getType());
        if (a.getBrand() != null && !a.getBrand().isBlank()) {
            sb.append(" ").append(a.getBrand());
        }
        if (a.getModel() != null && !a.getModel().isBlank()) {
            sb.append(" ").append(a.getModel());
        }
        return sb.toString().trim();
    }
}
