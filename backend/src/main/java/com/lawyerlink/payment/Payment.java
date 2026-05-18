package com.lawyerlink.payment;

import com.lawyerlink.appointment.Appointment;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    private Appointment appointment;

    private Double amount;

    private String provider;

    @Column(unique = true)
    private String reference;

    @Enumerated(EnumType.STRING)
    private PaymentStatus status;

    private LocalDateTime verifiedAt;
}
