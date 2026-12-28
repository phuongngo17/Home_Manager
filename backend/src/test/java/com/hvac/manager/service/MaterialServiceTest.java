package com.hvac.manager.service;

import com.hvac.manager.dto.request.StockInRequest;
import com.hvac.manager.dto.response.StockInLogResponse;
import com.hvac.manager.model.Material;
import com.hvac.manager.model.StockInLog;
import com.hvac.manager.repository.MaterialRepository;
import com.hvac.manager.repository.StockInLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MaterialServiceTest {

    @Mock
    private MaterialRepository materialRepository;

    @Mock
    private StockInLogRepository stockInLogRepository;

    private MaterialService materialService;

    @BeforeEach
    void setUp() {
        materialService = new MaterialService(materialRepository, stockInLogRepository);
    }

    @Test
    void stockIn_existingStock_updatesQtyAndWeightedAverageCost() {
        Material copperPipe = Material.builder()
                .id(10L)
                .shopId(1L)
                .name("Ống đồng phi 6-10")
                .unit("mét")
                .stockQty(new BigDecimal("10.000"))
                .minStock(new BigDecimal("5.000"))
                .avgCost(new BigDecimal("100000.00"))
                .defaultSalePrice(new BigDecimal("160000.00"))
                .isActive(true)
                .build();

        when(materialRepository.findByIdAndShopIdAndIsActiveTrue(10L, 1L)).thenReturn(Optional.of(copperPipe));
        when(materialRepository.save(any(Material.class))).thenAnswer(inv -> inv.getArgument(0));
        when(stockInLogRepository.save(any(StockInLog.class))).thenAnswer(inv -> {
            StockInLog log = inv.getArgument(0);
            log.setId(99L);
            return log;
        });

        StockInRequest req = new StockInRequest(
                new BigDecimal("5.000"),
                new BigDecimal("130000.00"),
                "NPP Điện Lạnh Miền Nam",
                "Nhập bổ sung"
        );

        StockInLogResponse res = materialService.stockIn(1L, 10L, req);

        // (10 * 100,000 + 5 * 130,000) / 15 = 1,650,000 / 15 = 110,000.00
        assertThat(res.updatedMaterial().stockQty()).isEqualByComparingTo("15.000");
        assertThat(res.updatedMaterial().avgCost()).isEqualByComparingTo("110000.00");
        assertThat(res.qty()).isEqualByComparingTo("5.000");
        assertThat(res.unitCost()).isEqualByComparingTo("130000.00");
        verify(stockInLogRepository).save(any(StockInLog.class));
    }

    @Test
    void stockIn_fractionalQtyFromZero_setsExactAvgCost() {
        Material gasR32 = Material.builder()
                .id(11L)
                .shopId(1L)
                .name("Gas R32")
                .unit("kg")
                .stockQty(new BigDecimal("0.000"))
                .minStock(new BigDecimal("2.000"))
                .avgCost(new BigDecimal("0.00"))
                .defaultSalePrice(new BigDecimal("350000.00"))
                .isActive(true)
                .build();

        when(materialRepository.findByIdAndShopIdAndIsActiveTrue(11L, 1L)).thenReturn(Optional.of(gasR32));
        when(materialRepository.save(any(Material.class))).thenAnswer(inv -> inv.getArgument(0));
        when(stockInLogRepository.save(any(StockInLog.class))).thenAnswer(inv -> inv.getArgument(0));

        StockInLogResponse res = materialService.stockIn(
                1L, 11L, new StockInRequest(new BigDecimal("2.500"), new BigDecimal("210000.00"), null, null)
        );

        assertThat(res.updatedMaterial().stockQty()).isEqualByComparingTo("2.500");
        assertThat(res.updatedMaterial().avgCost()).isEqualByComparingTo("210000.00");
        assertThat(res.updatedMaterial().isLowStock()).isFalse();
    }

    @Test
    void softDelete_marksMaterialInactive() {
        Material mat = Material.builder().id(12L).shopId(1L).name("Tụ 35uF").unit("cái").isActive(true).build();
        when(materialRepository.findByIdAndShopIdAndIsActiveTrue(12L, 1L)).thenReturn(Optional.of(mat));

        materialService.softDelete(1L, 12L);

        assertThat(mat.getIsActive()).isFalse();
        verify(materialRepository).save(mat);
    }
}
