package com.hvac.manager.service;

import com.hvac.manager.dto.request.RepairOrderItemRequest;
import com.hvac.manager.dto.request.RepairOrderRequest;
import com.hvac.manager.dto.response.RepairOrderResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.model.Material;
import com.hvac.manager.model.RepairOrder;
import com.hvac.manager.model.RepairOrderItem;
import com.hvac.manager.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RepairOrderServiceTest {

    @Mock
    private RepairOrderRepository repairOrderRepository;

    @Mock
    private RepairOrderItemRepository repairOrderItemRepository;

    @Mock
    private MaterialRepository materialRepository;

    @Mock
    private ApplianceRepository applianceRepository;

    @Mock
    private AppointmentRepository appointmentRepository;

    private RepairOrderService repairOrderService;

    @BeforeEach
    void setUp() {
        repairOrderService = new RepairOrderService(
                repairOrderRepository,
                repairOrderItemRepository,
                materialRepository,
                applianceRepository,
                appointmentRepository
        );
    }

    @Test
    void create_validOrder_deductsStockSnapshotsCostAndCalculatesTotal() {
        Material copper = Material.builder()
                .id(1L)
                .shopId(1L)
                .name("Ống đồng")
                .unit("mét")
                .stockQty(new BigDecimal("10.000"))
                .minStock(new BigDecimal("2.000"))
                .avgCost(new BigDecimal("95000.00"))
                .defaultSalePrice(new BigDecimal("150000.00"))
                .isActive(true)
                .build();

        when(materialRepository.findByIdAndShopIdAndIsActiveTrue(1L, 1L)).thenReturn(Optional.of(copper));
        when(materialRepository.save(any(Material.class))).thenAnswer(inv -> inv.getArgument(0));
        when(repairOrderRepository.save(any(RepairOrder.class))).thenAnswer(inv -> {
            RepairOrder o = inv.getArgument(0);
            o.setId(100L);
            return o;
        });
        when(repairOrderItemRepository.save(any(RepairOrderItem.class))).thenAnswer(inv -> {
            RepairOrderItem i = inv.getArgument(0);
            i.setId(200L);
            return i;
        });

        RepairOrderRequest req = new RepairOrderRequest(
                null,
                null,
                new BigDecimal("200000.00"),
                new BigDecimal("50000.00"),
                new BigDecimal("300000.00"),
                "CASH",
                "COMPLETED",
                List.of(new RepairOrderItemRequest(1L, new BigDecimal("2.500"), null, 6))
        );

        RepairOrderResponse res = repairOrderService.create(1L, 1L, req);

        // materialFee = 2.5 * 150,000 = 375,000.00
        // total = 200,000 + 375,000 + 50,000 = 625,000.00
        assertThat(copper.getStockQty()).isEqualByComparingTo("7.500");
        assertThat(res.materialFee()).isEqualByComparingTo("375000.00");
        assertThat(res.totalAmount()).isEqualByComparingTo("625000.00");
        assertThat(res.debtAmount()).isEqualByComparingTo("325000.00");
        assertThat(res.warrantyUuid()).hasSize(36);
        assertThat(res.items()).hasSize(1);
        assertThat(res.items().get(0).unitCostSnapshot()).isEqualByComparingTo("95000.00");
    }

    @Test
    void create_insufficientStock_throwsConflictBusinessException() {
        Material gas = Material.builder()
                .id(2L)
                .shopId(1L)
                .name("Gas R32")
                .unit("kg")
                .stockQty(new BigDecimal("1.000"))
                .avgCost(new BigDecimal("200000.00"))
                .defaultSalePrice(new BigDecimal("350000.00"))
                .isActive(true)
                .build();

        when(materialRepository.findByIdAndShopIdAndIsActiveTrue(2L, 1L)).thenReturn(Optional.of(gas));

        RepairOrderRequest req = new RepairOrderRequest(
                null,
                null,
                new BigDecimal("150000.00"),
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                null,
                "COMPLETED",
                List.of(new RepairOrderItemRequest(2L, new BigDecimal("1.500"), null, 3))
        );

        assertThatThrownBy(() -> repairOrderService.create(1L, 1L, req))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));

        assertThat(gas.getStockQty()).isEqualByComparingTo("1.000");
        verify(repairOrderRepository, never()).save(any());
    }

    @Test
    void cancel_activeOrder_restoresStockAndMarksCancelled() {
        RepairOrder order = RepairOrder.builder()
                .id(100L)
                .shopId(1L)
                .laborFee(new BigDecimal("150000.00"))
                .materialFee(new BigDecimal("300000.00"))
                .extraFee(BigDecimal.ZERO)
                .totalAmount(new BigDecimal("450000.00"))
                .paidAmount(BigDecimal.ZERO)
                .status("COMPLETED")
                .warrantyUuid("11111111-1111-1111-1111-111111111111")
                .build();

        RepairOrderItem item = RepairOrderItem.builder()
                .id(200L)
                .orderId(100L)
                .materialId(1L)
                .qty(new BigDecimal("2.000"))
                .unitPrice(new BigDecimal("150000.00"))
                .unitCostSnapshot(new BigDecimal("95000.00"))
                .warrantyMonths(6)
                .build();

        Material copper = Material.builder()
                .id(1L)
                .shopId(1L)
                .name("Ống đồng")
                .unit("mét")
                .stockQty(new BigDecimal("8.000"))
                .isActive(true)
                .build();

        when(repairOrderRepository.findByIdAndShopId(100L, 1L)).thenReturn(Optional.of(order));
        when(repairOrderItemRepository.findByOrderId(100L)).thenReturn(List.of(item));
        when(materialRepository.findByIdAndShopId(1L, 1L)).thenReturn(Optional.of(copper));
        when(materialRepository.save(any(Material.class))).thenAnswer(inv -> inv.getArgument(0));
        when(repairOrderRepository.save(any(RepairOrder.class))).thenAnswer(inv -> inv.getArgument(0));

        RepairOrderResponse res = repairOrderService.cancel(1L, 100L);

        assertThat(res.status()).isEqualTo("CANCELLED");
        assertThat(copper.getStockQty()).isEqualByComparingTo("10.000");
    }

    @Test
    void cancel_alreadyCancelledOrder_throwsConflict() {
        RepairOrder cancelled = RepairOrder.builder()
                .id(101L)
                .shopId(1L)
                .status("CANCELLED")
                .build();
        when(repairOrderRepository.findByIdAndShopId(101L, 1L)).thenReturn(Optional.of(cancelled));

        assertThatThrownBy(() -> repairOrderService.cancel(1L, 101L))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));
    }
}
