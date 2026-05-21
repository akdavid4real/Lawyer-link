package com.lawyerlink.payment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByReference(String reference);
    Optional<Payment> findByAppointmentId(Long appointmentId);
    long countByStatus(PaymentStatus status);
}
