package com.hvac.manager.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "repair_order_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RepairOrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id", nullable = false)
    private Long orderId;

    @Column(name = "material_id", nullable = false)
    private Long materialId;

    @Column(name = "qty", nullable = false, precision = 10, scale = 3)
    private BigDecimal qty;

    @Column(name = "unit_price", nullable = false, precision = 15, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "unit_cost_snapshot", nullable = false, precision = 15, scale = 2)
    private BigDecimal unitCostSnapshot;

    @Builder.Default
    @Column(name = "warranty_months", nullable = false)
    private Integer warrantyMonths = 0;

    @PrePersist
    protected void onCreate() {
        if (this.warrantyMonths == null) {
            this.warrantyMonths = 0;
        }
    }
}
