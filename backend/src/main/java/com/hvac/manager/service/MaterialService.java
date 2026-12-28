package com.hvac.manager.service;

import com.hvac.manager.dto.request.MaterialRequest;
import com.hvac.manager.dto.request.StockInRequest;
import com.hvac.manager.dto.response.MaterialResponse;
import com.hvac.manager.dto.response.StockInLogResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.Material;
import com.hvac.manager.model.StockInLog;
import com.hvac.manager.repository.MaterialRepository;
import com.hvac.manager.repository.StockInLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class MaterialService {

    private final MaterialRepository materialRepository;
    private final StockInLogRepository stockInLogRepository;

    public MaterialService(MaterialRepository materialRepository, StockInLogRepository stockInLogRepository) {
        this.materialRepository = materialRepository;
        this.stockInLogRepository = stockInLogRepository;
    }

    @Transactional(readOnly = true)
    public List<MaterialResponse> list(Long shopId, String keyword, boolean lowStockOnly) {
        String normalizedKeyword = (keyword == null || keyword.isBlank()) ? null : keyword.trim();
        return materialRepository.searchActive(shopId, normalizedKeyword, lowStockOnly)
                .stream()
                .map(MaterialResponse::from)
                .toList();
    }

    @Transactional
    public MaterialResponse create(Long shopId, MaterialRequest request) {
        Material material = Material.builder()
                .shopId(shopId)
                .name(request.name().trim())
                .unit(request.unit().trim())
                .stockQty(request.stockQty() != null ? request.stockQty().setScale(3, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(3, RoundingMode.HALF_UP))
                .minStock(request.minStock() != null ? request.minStock().setScale(3, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(3, RoundingMode.HALF_UP))
                .avgCost(request.avgCost() != null ? request.avgCost().setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                .defaultSalePrice(request.defaultSalePrice() != null ? request.defaultSalePrice().setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                .isActive(true)
                .build();

        return MaterialResponse.from(materialRepository.save(material));
    }

    @Transactional
    public MaterialResponse update(Long shopId, Long id, MaterialRequest request) {
        Material material = materialRepository.findByIdAndShopIdAndIsActiveTrue(id, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vật tư"));

        material.setName(request.name().trim());
        material.setUnit(request.unit().trim());
        if (request.minStock() != null) {
            material.setMinStock(request.minStock().setScale(3, RoundingMode.HALF_UP));
        }
        if (request.avgCost() != null) {
            material.setAvgCost(request.avgCost().setScale(2, RoundingMode.HALF_UP));
        }
        if (request.defaultSalePrice() != null) {
            material.setDefaultSalePrice(request.defaultSalePrice().setScale(2, RoundingMode.HALF_UP));
        }

        return MaterialResponse.from(materialRepository.save(material));
    }

    @Transactional
    public void softDelete(Long shopId, Long id) {
        Material material = materialRepository.findByIdAndShopIdAndIsActiveTrue(id, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vật tư"));
        material.setIsActive(false);
        materialRepository.save(material);
    }

    @Transactional
    public StockInLogResponse stockIn(Long shopId, Long materialId, StockInRequest request) {
        Material material = materialRepository.findByIdAndShopIdAndIsActiveTrue(materialId, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vật tư"));

        BigDecimal inQty = request.qty().setScale(3, RoundingMode.HALF_UP);
        BigDecimal inUnitCost = request.unitCost().setScale(2, RoundingMode.HALF_UP);
        if (inQty.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("Số lượng nhập kho phải lớn hơn 0");
        }

        BigDecimal oldQty = material.getStockQty() != null ? material.getStockQty() : BigDecimal.ZERO;
        BigDecimal oldAvgCost = material.getAvgCost() != null ? material.getAvgCost() : BigDecimal.ZERO;

        BigDecimal newQty = oldQty.add(inQty).setScale(3, RoundingMode.HALF_UP);
        BigDecimal totalValue = oldQty.multiply(oldAvgCost).add(inQty.multiply(inUnitCost));
        BigDecimal newAvgCost = totalValue.divide(newQty, 2, RoundingMode.HALF_UP);

        material.setStockQty(newQty);
        material.setAvgCost(newAvgCost);
        Material savedMaterial = materialRepository.save(material);

        StockInLog log = StockInLog.builder()
                .shopId(shopId)
                .materialId(materialId)
                .qty(inQty)
                .unitCost(inUnitCost)
                .supplier(request.supplier() != null ? request.supplier().trim() : null)
                .note(request.note())
                .build();
        StockInLog savedLog = stockInLogRepository.save(log);

        return StockInLogResponse.from(savedLog, MaterialResponse.from(savedMaterial));
    }
}
