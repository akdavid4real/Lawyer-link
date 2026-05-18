package com.lawyerlink.appointment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByClientId(Long clientId);
    List<Appointment> findByLawyerProfile_User_Id(Long lawyerId);
    boolean existsByLawyerProfile_IdAndScheduledAt(Long lawyerProfileId, LocalDateTime scheduledAt);
}
