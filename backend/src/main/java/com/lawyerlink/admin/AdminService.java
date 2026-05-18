package com.lawyerlink.admin;

import com.lawyerlink.appointment.AppointmentRepository;
import com.lawyerlink.lawyer.LawyerProfile;
import com.lawyerlink.lawyer.LawyerProfileRepository;
import com.lawyerlink.lawyer.ProfileApprovalStatus;
import com.lawyerlink.lawyer.Specialty;
import com.lawyerlink.lawyer.SpecialtyRepository;
import com.lawyerlink.payment.PaymentRepository;
import com.lawyerlink.user.AccountStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final LawyerProfileRepository lawyerProfileRepository;
    private final SpecialtyRepository specialtyRepository;
    private final AppointmentRepository appointmentRepository;
    private final PaymentRepository paymentRepository;

    public List<LawyerProfile> pendingLawyers() {
        return lawyerProfileRepository.findByApprovalStatus(ProfileApprovalStatus.PENDING);
    }

    public LawyerProfile approve(Long lawyerProfileId) {
        LawyerProfile profile = lawyerProfileRepository.findById(lawyerProfileId)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer profile not found"));
        profile.setApprovalStatus(ProfileApprovalStatus.APPROVED);
        profile.getUser().setStatus(AccountStatus.ACTIVE);
        return lawyerProfileRepository.save(profile);
    }

    public Specialty addSpecialty(String name) {
        Specialty specialty = new Specialty();
        specialty.setName(name);
        return specialtyRepository.save(specialty);
    }

    public Map<String, Long> dashboard() {
        return Map.of(
            "pendingLawyers", (long) pendingLawyers().size(),
            "totalAppointments", appointmentRepository.count(),
            "totalPayments", paymentRepository.count()
        );
    }
}
