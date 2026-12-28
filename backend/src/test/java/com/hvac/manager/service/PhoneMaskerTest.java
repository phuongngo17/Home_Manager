package com.hvac.manager.service;

import com.hvac.manager.util.PhoneMasker;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class PhoneMaskerTest {

    @Test
    void maskPhone_standardVietnameseNumber_masksMiddleDigits() {
        assertThat(PhoneMasker.maskPhone("0908123679")).isEqualTo("0908***679");
        assertThat(PhoneMasker.maskPhone("0908 123 679")).isEqualTo("0908***679");
    }

    @Test
    void maskPhone_blankOrNull_returnsEmpty() {
        assertThat(PhoneMasker.maskPhone(null)).isEmpty();
        assertThat(PhoneMasker.maskPhone("   ")).isEmpty();
    }

    @Test
    void maskAddress_multiSegmentAddress_masksStreetAndKeepsRegion() {
        assertThat(PhoneMasker.maskAddress("123 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM"))
                .isEqualTo("***, Phường Bến Nghé, Quận 1, TP.HCM");
    }

    @Test
    void maskAddress_blankOrNull_returnsEmpty() {
        assertThat(PhoneMasker.maskAddress(null)).isEmpty();
        assertThat(PhoneMasker.maskAddress("")).isEmpty();
    }
}
