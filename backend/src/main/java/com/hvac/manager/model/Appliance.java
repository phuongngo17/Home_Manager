package com.hvac.manager.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "appliances")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Appliance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shop_id", nullable = false)
    private Long shopId;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "qr_code", nullable = false, unique = true, length = 36, columnDefinition = "CHAR(36)")
    private String qrCode;

    @Column(name = "type", nullable = false, length = 60)
    private String type;

    @Column(name = "brand", length = 80)
    private String brand;

    @Column(name = "model", length = 100)
    private String model;

    @Column(name = "btu", length = 50)
    private String btu;

    @Column(name = "gas_type", length = 30)
    private String gasType;

    @Column(name = "location", length = 150)
    private String location;

    @Column(name = "photo_url", length = 500)
    private String photoUrl;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (this.qrCode == null || this.qrCode.isBlank()) {
            this.qrCode = UUID.randomUUID().toString();
        }
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }
}
