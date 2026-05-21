package com.lawyerlink.contact;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
public class ContactInquiry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String email;

    private String phone;

    private String legalArea;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false, length = 2500)
    private String message;

    private LocalDateTime createdAt;

    private boolean resolved;
}
