package com.lawyerlink.admin;

import com.lawyerlink.appointment.AppointmentRepository;
import com.lawyerlink.appointment.AppointmentStatus;
import com.lawyerlink.contact.ContactInquiryRepository;
import com.lawyerlink.lawyer.LawyerProfile;
import com.lawyerlink.lawyer.LawyerProfileRepository;
import com.lawyerlink.lawyer.ProfileApprovalStatus;
import com.lawyerlink.lawyer.Specialty;
import com.lawyerlink.lawyer.SpecialtyRepository;
import com.lawyerlink.payment.PaymentRepository;
import com.lawyerlink.payment.PaymentStatus;
import com.lawyerlink.user.AccountStatus;
import com.lawyerlink.user.Role;
import com.lawyerlink.user.UserRepository;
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
    private final UserRepository userRepository;
    private final ContactInquiryRepository contactInquiryRepository;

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

    public LawyerProfile reject(Long lawyerProfileId) {
        LawyerProfile profile = lawyerProfileRepository.findById(lawyerProfileId)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer profile not found"));
        profile.setApprovalStatus(ProfileApprovalStatus.REJECTED);
        return lawyerProfileRepository.save(profile);
    }

    public Specialty addSpecialty(String name) {
        Specialty specialty = new Specialty();
        specialty.setName(name);
        return specialtyRepository.save(specialty);
    }

    public Map<String, Long> dashboard() {
        return Map.of(
            "pendingLawyers", lawyerProfileRepository.countByApprovalStatus(ProfileApprovalStatus.PENDING),
            "approvedLawyers", lawyerProfileRepository.countByApprovalStatus(ProfileApprovalStatus.APPROVED),
            "totalClients", userRepository.countByRole(Role.CLIENT),
            "totalAppointments", appointmentRepository.count(),
            "confirmedAppointments", appointmentRepository.countByStatus(AppointmentStatus.CONFIRMED),
            "completedAppointments", appointmentRepository.countByStatus(AppointmentStatus.COMPLETED),
            "totalPayments", paymentRepository.count(),
            "paidPayments", paymentRepository.countByStatus(PaymentStatus.PAID),
            "openInquiries", contactInquiryRepository.countByResolved(false)
        );
    }
}
