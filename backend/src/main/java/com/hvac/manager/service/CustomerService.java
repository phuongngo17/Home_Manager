package com.hvac.manager.service;

import com.hvac.manager.dto.request.CustomerRequest;
import com.hvac.manager.dto.response.ApplianceResponse;
import com.hvac.manager.dto.response.CustomerResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.Customer;
import com.hvac.manager.repository.ApplianceRepository;
import com.hvac.manager.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final ApplianceRepository applianceRepository;

    public CustomerService(CustomerRepository customerRepository, ApplianceRepository applianceRepository) {
        this.customerRepository = customerRepository;
        this.applianceRepository = applianceRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> search(Long shopId, String keyword, String type) {
        String normalizedKeyword = (keyword == null || keyword.isBlank()) ? null : keyword.trim();
        String normalizedType = (type == null || type.isBlank()) ? null : type.trim().toUpperCase();
        if (normalizedType != null && !"RETAIL".equals(normalizedType) && !"WHOLESALE".equals(normalizedType)) {
            throw new BusinessException("Loại khách hàng không hợp lệ (chỉ chấp nhận RETAIL hoặc WHOLESALE)");
        }
        return customerRepository.search(shopId, normalizedKeyword, normalizedType)
                .stream()
                .map(CustomerResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse getById(Long shopId, Long id) {
        Customer customer = customerRepository.findByIdAndShopId(id, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng"));
        return CustomerResponse.from(customer);
    }

    @Transactional
    public CustomerResponse create(Long shopId, CustomerRequest request) {
        String phone = request.phone().trim();
        if (customerRepository.existsByShopIdAndPhone(shopId, phone)) {
            throw new BusinessException("Số điện thoại khách hàng đã tồn tại trong tiệm", HttpStatus.CONFLICT);
        }

        Customer customer = Customer.builder()
                .shopId(shopId)
                .name(request.name().trim())
                .phone(phone)
                .address(request.address() != null ? request.address().trim() : null)
                .customerType(request.customerType() != null ? request.customerType().trim().toUpperCase() : "RETAIL")
                .note(request.note())
                .build();

        return CustomerResponse.from(customerRepository.save(customer));
    }

    @Transactional
    public CustomerResponse update(Long shopId, Long id, CustomerRequest request) {
        Customer customer = customerRepository.findByIdAndShopId(id, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng"));

        String phone = request.phone().trim();
        if (customerRepository.existsByShopIdAndPhoneAndIdNot(shopId, phone, id)) {
            throw new BusinessException("Số điện thoại khách hàng đã tồn tại trong tiệm", HttpStatus.CONFLICT);
        }

        customer.setName(request.name().trim());
        customer.setPhone(phone);
        customer.setAddress(request.address() != null ? request.address().trim() : null);
        if (request.customerType() != null) {
            customer.setCustomerType(request.customerType().trim().toUpperCase());
        }
        customer.setNote(request.note());

        return CustomerResponse.from(customerRepository.save(customer));
    }

    @Transactional(readOnly = true)
    public List<ApplianceResponse> getCustomerAppliances(Long shopId, Long customerId) {
        if (customerRepository.findByIdAndShopId(customerId, shopId).isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy khách hàng");
        }
        return applianceRepository.findByShopIdAndCustomerIdOrderByCreatedAtDesc(shopId, customerId)
                .stream()
                .map(ApplianceResponse::from)
                .toList();
    }
}
