package com.hvac.manager.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "static_error_codes", uniqueConstraints = {
        @UniqueConstraint(name = "uk_static_error_codes_brand_code", columnNames = {"brand", "code"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StaticErrorCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "brand", nullable = false, length = 80)
    private String brand;

    @Column(name = "code", nullable = false, length = 30)
    private String code;

    @Column(name = "symptom", nullable = false, length = 255)
    private String symptom;

    @Column(name = "cause", columnDefinition = "TEXT")
    private String cause;

    @Column(name = "check_guide", columnDefinition = "TEXT")
    private String checkGuide;
}
