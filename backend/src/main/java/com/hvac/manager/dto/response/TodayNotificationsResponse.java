package com.hvac.manager.dto.response;

import java.util.List;

public record TodayNotificationsResponse(
        int totalCount,
        int upcomingAppointmentsCount,
        int dueInvoicesCount,
        int lowStockMaterialsCount,
        List<NotificationItemResponse> items
) {
}
