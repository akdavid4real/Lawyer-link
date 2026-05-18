package com.lawyerlink.appointment;

import com.lawyerlink.lawyer.LawyerProfile;
import com.lawyerlink.payment.PaymentStatus;
import com.lawyerlink.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private User client;

    @ManyToOne(optional = false)
    private LawyerProfile lawyerProfile;

    private LocalDateTime scheduledAt;

    private Integer durationMinutes;

    @Enumerated(EnumType.STRING)
    private AppointmentStatus status;

    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    private String meetingLink;

    @Column(length = 1000)
    private String notes;
}
