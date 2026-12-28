package com.hvac.manager.dto.response;

public record AiUsageTodayResponse(
        long usedToday,
        int dailyQuota,
        long remaining
) {
}
