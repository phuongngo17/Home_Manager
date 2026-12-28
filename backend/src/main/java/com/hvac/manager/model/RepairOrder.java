package com.hvac.manager.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "repair_orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RepairOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shop_id", nullable = false)
    private Long shopId;

    @Column(name = "appointment_id")
    private Long appointmentId;

    @Column(name = "appliance_id")
    private Long applianceId;

    @Column(name = "handled_by")
    private Long handledBy;

    @Builder.Default
    @Column(name = "labor_fee", nullable = false, precision = 15, scale = 2)
    private BigDecimal laborFee = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "material_fee", nullable = false, precision = 15, scale = 2)
    private BigDecimal materialFee = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "extra_fee", nullable = false, precision = 15, scale = 2)
    private BigDecimal extraFee = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "total_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "paid_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal paidAmount = BigDecimal.ZERO;

    @Column(name = "payment_method", length = 20)
    private String paymentMethod;

    @Builder.Default
    @Column(name = "status", nullable = false, length = 30)
    private String status = "IN_PROGRESS";

    @Column(name = "warranty_uuid", nullable = false, unique = true, length = 36, columnDefinition = "CHAR(36)")
    private String warrantyUuid;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.laborFee == null) this.laborFee = BigDecimal.ZERO;
        if (this.materialFee == null) this.materialFee = BigDecimal.ZERO;
        if (this.extraFee == null) this.extraFee = BigDecimal.ZERO;
        if (this.totalAmount == null) this.totalAmount = BigDecimal.ZERO;
        if (this.paidAmount == null) this.paidAmount = BigDecimal.ZERO;
        if (this.status == null) this.status = "IN_PROGRESS";
        if (this.warrantyUuid == null || this.warrantyUuid.isBlank()) {
            this.warrantyUuid = UUID.randomUUID().toString();
        }
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }
}
