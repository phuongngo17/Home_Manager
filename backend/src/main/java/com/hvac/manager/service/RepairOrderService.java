package com.hvac.manager.service;

import com.hvac.manager.dto.request.RepairOrderItemRequest;
import com.hvac.manager.dto.request.RepairOrderPaymentRequest;
import com.hvac.manager.dto.request.RepairOrderRequest;
import com.hvac.manager.dto.response.RepairOrderItemResponse;
import com.hvac.manager.dto.response.RepairOrderResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.Material;
import com.hvac.manager.model.RepairOrder;
import com.hvac.manager.model.RepairOrderItem;
import com.hvac.manager.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class RepairOrderService {

    private final RepairOrderRepository repairOrderRepository;
    private final RepairOrderItemRepository repairOrderItemRepository;
    private final MaterialRepository materialRepository;
    private final ApplianceRepository applianceRepository;
    private final AppointmentRepository appointmentRepository;

    public RepairOrderService(
            RepairOrderRepository repairOrderRepository,
            RepairOrderItemRepository repairOrderItemRepository,
            MaterialRepository materialRepository,
            ApplianceRepository applianceRepository,
            AppointmentRepository appointmentRepository
    ) {
        this.repairOrderRepository = repairOrderRepository;
        this.repairOrderItemRepository = repairOrderItemRepository;
        this.materialRepository = materialRepository;
        this.applianceRepository = applianceRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional
    public RepairOrderResponse create(Long shopId, Long handledByUserId, RepairOrderRequest request) {
        if (request.appointmentId() != null
                && appointmentRepository.findByIdAndShopId(request.appointmentId(), shopId).isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy lịch hẹn tương ứng");
        }
        if (request.applianceId() != null
                && applianceRepository.findByIdAndShopId(request.applianceId(), shopId).isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy thiết bị tương ứng");
        }

        BigDecimal laborFee = scaleMoney(request.laborFee());
        BigDecimal extraFee = scaleMoney(request.extraFee());
        BigDecimal materialFee = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        List<RepairOrderItemRequest> itemRequests = request.items() != null ? request.items() : List.of();
        List<PreparedOrderItem> preparedItems = new ArrayList<>();

        for (RepairOrderItemRequest itemReq : itemRequests) {
            Material material = materialRepository.findByIdAndShopIdAndIsActiveTrue(itemReq.materialId(), shopId)
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vật tư có ID: " + itemReq.materialId()));

            BigDecimal qty = itemReq.qty().setScale(3, RoundingMode.HALF_UP);
            if (material.getStockQty().compareTo(qty) < 0) {
                throw new BusinessException(
                        "Vật tư '" + material.getName() + "' không đủ tồn kho (còn "
                                + material.getStockQty().stripTrailingZeros().toPlainString()
                                + " " + material.getUnit() + ")",
                        HttpStatus.CONFLICT
                );
            }

            material.setStockQty(material.getStockQty().subtract(qty).setScale(3, RoundingMode.HALF_UP));
            materialRepository.save(material);

            BigDecimal unitPrice = itemReq.unitPrice() != null
                    ? scaleMoney(itemReq.unitPrice())
                    : scaleMoney(material.getDefaultSalePrice());
            BigDecimal unitCostSnapshot = scaleMoney(material.getAvgCost());
            BigDecimal lineTotal = qty.multiply(unitPrice).setScale(2, RoundingMode.HALF_UP);
            materialFee = materialFee.add(lineTotal).setScale(2, RoundingMode.HALF_UP);

            preparedItems.add(new PreparedOrderItem(
                    material,
                    qty,
                    unitPrice,
                    unitCostSnapshot,
                    itemReq.warrantyMonths() != null ? itemReq.warrantyMonths() : 0
            ));
        }

        BigDecimal totalAmount = laborFee.add(materialFee).add(extraFee).setScale(2, RoundingMode.HALF_UP);
        BigDecimal paidAmount = scaleMoney(request.paidAmount());
        if (paidAmount.compareTo(totalAmount) > 0) {
            throw new BusinessException("Số tiền đã thanh toán không được vượt quá tổng tiền phiếu sửa chữa");
        }

        String status = (request.status() != null && !request.status().isBlank())
                ? request.status().trim().toUpperCase()
                : "COMPLETED";
        if ("CANCELLED".equals(status)) {
            throw new BusinessException("Không thể tạo mới phiếu sửa chữa ở trạng thái CANCELLED");
        }

        RepairOrder order = RepairOrder.builder()
                .shopId(shopId)
                .appointmentId(request.appointmentId())
                .applianceId(request.applianceId())
                .handledBy(handledByUserId)
                .laborFee(laborFee)
                .materialFee(materialFee)
                .extraFee(extraFee)
                .totalAmount(totalAmount)
                .paidAmount(paidAmount)
                .paymentMethod(request.paymentMethod())
                .status(status)
                .warrantyUuid(UUID.randomUUID().toString())
                .completedAt("COMPLETED".equals(status) ? LocalDateTime.now() : null)
                .build();

        RepairOrder savedOrder = repairOrderRepository.save(order);

        List<RepairOrderItemResponse> itemResponses = new ArrayList<>();
        for (PreparedOrderItem p : preparedItems) {
            RepairOrderItem item = RepairOrderItem.builder()
                    .orderId(savedOrder.getId())
                    .materialId(p.material().getId())
                    .qty(p.qty())
                    .unitPrice(p.unitPrice())
                    .unitCostSnapshot(p.unitCostSnapshot())
                    .warrantyMonths(p.warrantyMonths())
                    .build();
            RepairOrderItem savedItem = repairOrderItemRepository.save(item);
            itemResponses.add(RepairOrderItemResponse.from(savedItem, p.material().getName(), p.material().getUnit()));
        }

        return RepairOrderResponse.from(savedOrder, itemResponses);
    }

    @Transactional
    public RepairOrderResponse cancel(Long shopId, Long orderId) {
        RepairOrder order = repairOrderRepository.findByIdAndShopId(orderId, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu sửa chữa"));

        if ("CANCELLED".equalsIgnoreCase(order.getStatus())) {
            throw new BusinessException("Phiếu sửa chữa đã được hủy trước đó", HttpStatus.CONFLICT);
        }

        List<RepairOrderItem> items = repairOrderItemRepository.findByOrderId(order.getId());
        for (RepairOrderItem item : items) {
            materialRepository.findByIdAndShopId(item.getMaterialId(), shopId).ifPresent(material -> {
                material.setStockQty(material.getStockQty().add(item.getQty()).setScale(3, RoundingMode.HALF_UP));
                materialRepository.save(material);
            });
        }

        order.setStatus("CANCELLED");
        RepairOrder saved = repairOrderRepository.save(order);
        return toResponse(saved, items, shopId);
    }

    @Transactional
    public RepairOrderResponse recordPayment(Long shopId, Long orderId, RepairOrderPaymentRequest request) {
        RepairOrder order = repairOrderRepository.findByIdAndShopId(orderId, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu sửa chữa"));

        if ("CANCELLED".equalsIgnoreCase(order.getStatus())) {
            throw new BusinessException("Không thể thanh toán cho phiếu sửa chữa đã hủy", HttpStatus.CONFLICT);
        }

        BigDecimal amount = scaleMoney(request.amount());
        BigDecimal newPaid = order.getPaidAmount().add(amount).setScale(2, RoundingMode.HALF_UP);
        if (newPaid.compareTo(order.getTotalAmount()) > 0) {
            throw new BusinessException("Số tiền thanh toán vượt quá công nợ còn lại của phiếu sửa chữa");
        }

        order.setPaidAmount(newPaid);
        order.setPaymentMethod(request.paymentMethod().trim().toUpperCase());
        if (newPaid.compareTo(order.getTotalAmount()) == 0) {
            order.setStatus("COMPLETED");
            if (order.getCompletedAt() == null) {
                order.setCompletedAt(LocalDateTime.now());
            }
        }

        RepairOrder saved = repairOrderRepository.save(order);
        List<RepairOrderItem> items = repairOrderItemRepository.findByOrderId(saved.getId());
        return toResponse(saved, items, shopId);
    }

    @Transactional(readOnly = true)
    public List<RepairOrderResponse> getRepairHistoryByAppliance(Long shopId, Long applianceId) {
        if (applianceRepository.findByIdAndShopId(applianceId, shopId).isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy thiết bị");
        }
        List<RepairOrder> orders = repairOrderRepository.findByShopIdAndApplianceIdOrderByCreatedAtDesc(shopId, applianceId);
        return orders.stream()
                .map(o -> toResponse(o, repairOrderItemRepository.findByOrderId(o.getId()), shopId))
                .toList();
    }

    private RepairOrderResponse toResponse(RepairOrder order, List<RepairOrderItem> items, Long shopId) {
        Map<Long, Material> materialCache = new HashMap<>();
        List<RepairOrderItemResponse> itemResponses = items.stream()
                .map(item -> {
                    Material m = materialCache.computeIfAbsent(
                            item.getMaterialId(),
                            id -> materialRepository.findByIdAndShopId(id, shopId).orElse(null)
                    );
                    return RepairOrderItemResponse.from(
                            item,
                            m != null ? m.getName() : "Vật tư #" + item.getMaterialId(),
                            m != null ? m.getUnit() : ""
                    );
                })
                .toList();
        return RepairOrderResponse.from(order, itemResponses);
    }

    private BigDecimal scaleMoney(BigDecimal value) {
        return (value != null ? value : BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    private record PreparedOrderItem(
            Material material,
            BigDecimal qty,
            BigDecimal unitPrice,
            BigDecimal unitCostSnapshot,
            int warrantyMonths
    ) {
    }
}
