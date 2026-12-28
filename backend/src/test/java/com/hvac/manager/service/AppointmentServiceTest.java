package com.hvac.manager.service;

import com.hvac.manager.dto.request.AppointmentRequest;
import com.hvac.manager.dto.request.AppointmentStatusUpdateRequest;
import com.hvac.manager.dto.response.AppointmentResponse;
import com.hvac.manager.exception.BusinessException;
import com.hvac.manager.model.Appointment;
import com.hvac.manager.model.Customer;
import com.hvac.manager.repository.AppointmentRepository;
import com.hvac.manager.repository.CustomerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private CustomerRepository customerRepository;

    private AppointmentService appointmentService;

    @BeforeEach
    void setUp() {
        appointmentService = new AppointmentService(appointmentRepository, customerRepository);
    }

    @Test
    void create_noConflict_createsAppointmentSuccessfully() {
        Customer customer = Customer.builder().id(10L).shopId(1L).name("Anh Hùng").phone("0908123456").build();
        LocalDateTime slot = LocalDateTime.of(2026, 12, 29, 9, 0);

        when(customerRepository.findByIdAndShopId(10L, 1L)).thenReturn(Optional.of(customer));
        when(appointmentRepository.existsConflictInWindow(eq(1L), eq(1L), any(), any(), anyCollection()))
                .thenReturn(false);
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(inv -> {
            Appointment a = inv.getArgument(0);
            a.setId(55L);
            return a;
        });

        AppointmentResponse res = appointmentService.create(
                1L, 1L, new AppointmentRequest(10L, 1L, slot, "Vệ sinh 2 máy lạnh")
        );

        assertThat(res.id()).isEqualTo(55L);
        assertThat(res.status()).isEqualTo("PENDING_SURVEY");
        assertThat(res.customerName()).isEqualTo("Anh Hùng");
        assertThat(res.handledBy()).isEqualTo(1L);
    }

    @Test
    void create_conflictingTimeWindowForSameAssignee_throwsConflict() {
        Customer customer = Customer.builder().id(10L).shopId(1L).name("Anh Hùng").phone("0908123456").build();
        LocalDateTime slot = LocalDateTime.of(2026, 12, 29, 9, 30);

        when(customerRepository.findByIdAndShopId(10L, 1L)).thenReturn(Optional.of(customer));
        when(appointmentRepository.existsConflictInWindow(eq(1L), eq(1L), any(), any(), anyCollection()))
                .thenReturn(true);

        assertThatThrownBy(() -> appointmentService.create(
                1L, 1L, new AppointmentRequest(10L, 1L, slot, "Sửa máy lạnh")
        ))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> assertThat(((BusinessException) ex).getStatus()).isEqualTo(HttpStatus.CONFLICT));

        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void updateStatus_validStatus_updatesAppointment() {
        Appointment existing = Appointment.builder()
                .id(55L)
                .shopId(1L)
                .customerId(10L)
                .handledBy(1L)
                .scheduledAt(LocalDateTime.of(2026, 12, 29, 9, 0))
                .status("PENDING_SURVEY")
                .build();

        when(appointmentRepository.findByIdAndShopId(55L, 1L)).thenReturn(Optional.of(existing));
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(customerRepository.findByIdAndShopId(10L, 1L)).thenReturn(Optional.empty());

        AppointmentResponse res = appointmentService.updateStatus(
                1L, 55L, new AppointmentStatusUpdateRequest("IN_PROGRESS", "Đang thi công")
        );

        assertThat(res.status()).isEqualTo("IN_PROGRESS");
        assertThat(res.quoteNote()).isEqualTo("Đang thi công");
    }
}
