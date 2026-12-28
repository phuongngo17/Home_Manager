package com.hvac.manager.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

@Configuration
public class AiAdapterConfig {

    @Bean("aiRestClient")
    public RestClient aiRestClient(@Value("${app.ai.timeout-ms:5000}") int timeoutMs) {
        int safeTimeout = Math.min(Math.max(timeoutMs, 1000), 5000);
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofMillis(safeTimeout));
        factory.setReadTimeout(Duration.ofMillis(safeTimeout));
        return RestClient.builder()
                .requestFactory(factory)
                .build();
    }
}
