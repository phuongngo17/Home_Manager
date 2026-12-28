package com.hvac.manager.service;

import com.hvac.manager.dto.request.OperatingExpenseRequest;
import com.hvac.manager.dto.response.OperatingExpenseResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.OperatingExpense;
import com.hvac.manager.repository.OperatingExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
public class OperatingExpenseService {

    private final OperatingExpenseRepository operatingExpenseRepository;

    public OperatingExpenseService(OperatingExpenseRepository operatingExpenseRepository) {
        this.operatingExpenseRepository = operatingExpenseRepository;
    }

    @Transactional(readOnly = true)
    public List<OperatingExpenseResponse> list(Long shopId, LocalDate from, LocalDate to) {
        LocalDate effectiveTo = to != null ? to : LocalDate.now();
        LocalDate effectiveFrom = from != null ? from : effectiveTo.withDayOfMonth(1);
        if (effectiveFrom.isAfter(effectiveTo)) {
            throw new BusinessException("Ngày bắt đầu không được lớn hơn ngày kết thúc");
        }
        return operatingExpenseRepository
                .findByShopIdAndExpenseDateBetweenOrderByExpenseDateDesc(shopId, effectiveFrom, effectiveTo)
                .stream()
                .map(OperatingExpenseResponse::from)
                .toList();
    }

    @Transactional
    public OperatingExpenseResponse create(Long shopId, OperatingExpenseRequest request) {
        OperatingExpense expense = OperatingExpense.builder()
                .shopId(shopId)
                .title(request.title().trim())
                .amount(request.amount().setScale(2, RoundingMode.HALF_UP))
                .expenseDate(request.expenseDate())
                .note(request.note())
                .build();
        return OperatingExpenseResponse.from(operatingExpenseRepository.save(expense));
    }

    @Transactional
    public void delete(Long shopId, Long id) {
        OperatingExpense expense = operatingExpenseRepository.findByIdAndShopId(id, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khoản chi phí vận hành"));
        operatingExpenseRepository.delete(expense);
    }
}
