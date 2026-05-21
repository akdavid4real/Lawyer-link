package com.lawyerlink.admin.dto;

public record AdminDashboardResponse(
    long pendingLawyers,
    long approvedLawyers,
    long totalClients,
    long totalAppointments,
    long confirmedAppointments,
    long completedAppointments,
    long totalPayments,
    long paidPayments,
    long openInquiries
) {
}
