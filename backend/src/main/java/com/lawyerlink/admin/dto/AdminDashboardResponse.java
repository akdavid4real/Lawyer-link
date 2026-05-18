package com.lawyerlink.admin.dto;

public record AdminDashboardResponse(
    long pendingLawyers,
    long totalAppointments,
    long totalPayments
) {
}
