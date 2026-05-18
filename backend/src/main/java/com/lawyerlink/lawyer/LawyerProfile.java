package com.lawyerlink.lawyer;

import com.lawyerlink.user.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

@Entity
@Getter
@Setter
public class LawyerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    private User user;

    @Column(length = 2000)
    private String bio;

    private String city;

    private String state;

    private Integer yearsOfExperience = 0;

    private String languages;

    private Double consultationFee;

    @Enumerated(EnumType.STRING)
    private ProfileApprovalStatus approvalStatus;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "lawyer_specialties",
        joinColumns = @JoinColumn(name = "lawyer_profile_id"),
        inverseJoinColumns = @JoinColumn(name = "specialty_id"))
    private Set<Specialty> specialties = new HashSet<>();
}
