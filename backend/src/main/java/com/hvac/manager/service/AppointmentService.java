package com.hvac.manager.service;

import com.hvac.manager.dto.request.AppointmentRequest;
import com.hvac.manager.dto.request.AppointmentStatusUpdateRequest;
import com.hvac.manager.dto.response.AppointmentResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.exception.ResourceNotFoundException;
import com.hvac.manager.model.Appointment;
import com.hvac.manager.model.Customer;
import com.hvac.manager.repository.AppointmentRepository;
import com.hvac.manager.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
public class AppointmentService {

    private static final Set<String> VALID_STATUSES = Set.of(
            "PENDING_SURVEY", "PENDING_QUOTE", "WAITING_PARTS", "IN_PROGRESS", "COMPLETED", "CANCELLED"
    );
    private static final List<String> CLOSED_STATUSES = List.of("COMPLETED", "CANCELLED");
    private static final long CONFLICT_WINDOW_MINUTES = 60L;

    private final AppointmentRepository appointmentRepository;
    private final CustomerRepository customerRepository;

    public AppointmentService(AppointmentRepository appointmentRepository, CustomerRepository customerRepository) {
        this.appointmentRepository = appointmentRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> search(Long shopId, LocalDate date, String status, Long handledBy) {
        String normalizedStatus = (status == null || status.isBlank()) ? null : status.trim().toUpperCase();
        if (normalizedStatus != null && !VALID_STATUSES.contains(normalizedStatus)) {
            throw new BusinessException("Trạng thái lịch hẹn không hợp lệ");
        }

        LocalDateTime from = date != null ? date.atStartOfDay() : null;
        LocalDateTime to = date != null ? date.plusDays(1).atStartOfDay() : null;

        return appointmentRepository.search(shopId, from, to, normalizedStatus, handledBy)
                .stream()
                .map(a -> toResponse(a, shopId))
                .toList();
    }

    @Transactional
    public AppointmentResponse create(Long shopId, Long currentUserId, AppointmentRequest request) {
        Customer customer = customerRepository.findByIdAndShopId(request.customerId(), shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng"));

        Long assignee = request.handledBy() != null ? request.handledBy() : currentUserId;
        LocalDateTime scheduledAt = request.scheduledAt();
        LocalDateTime windowStart = scheduledAt.minusMinutes(CONFLICT_WINDOW_MINUTES);
        LocalDateTime windowEnd = scheduledAt.plusMinutes(CONFLICT_WINDOW_MINUTES);

        if (appointmentRepository.existsConflictInWindow(shopId, assignee, windowStart, windowEnd, CLOSED_STATUSES)) {
            throw new BusinessException(
                    "Khung giờ này bị trùng với một lịch hẹn đang mở khác (trong khoảng ±60 phút)",
                    HttpStatus.CONFLICT
            );
        }

        Appointment appointment = Appointment.builder()
                .shopId(shopId)
                .customerId(customer.getId())
                .handledBy(assignee)
                .scheduledAt(scheduledAt)
                .status("PENDING_SURVEY")
                .quoteNote(request.quoteNote())
                .build();

        Appointment saved = appointmentRepository.save(appointment);
        return AppointmentResponse.from(saved, customer.getName(), customer.getPhone());
    }

    @Transactional
    public AppointmentResponse updateStatus(Long shopId, Long id, AppointmentStatusUpdateRequest request) {
        Appointment appointment = appointmentRepository.findByIdAndShopId(id, shopId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch hẹn"));

        String newStatus = request.status().trim().toUpperCase();
        if (!VALID_STATUSES.contains(newStatus)) {
            throw new BusinessException("Trạng thái lịch hẹn không hợp lệ");
        }

        appointment.setStatus(newStatus);
        if (request.quoteNote() != null) {
            appointment.setQuoteNote(request.quoteNote());
        }

        Appointment saved = appointmentRepository.save(appointment);
        return toResponse(saved, shopId);
    }

    private AppointmentResponse toResponse(Appointment a, Long shopId) {
        Customer customer = customerRepository.findByIdAndShopId(a.getCustomerId(), shopId).orElse(null);
        return AppointmentResponse.from(
                a,
                customer != null ? customer.getName() : "",
                customer != null ? customer.getPhone() : ""
        );
    }
}
