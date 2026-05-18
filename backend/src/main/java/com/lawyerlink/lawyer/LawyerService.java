package com.lawyerlink.lawyer;

import com.lawyerlink.lawyer.dto.AvailabilityRequest;
import com.lawyerlink.lawyer.dto.LawyerProfileRequest;
import com.lawyerlink.user.Role;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class LawyerService {

    private final LawyerProfileRepository lawyerProfileRepository;
    private final AvailabilityRuleRepository availabilityRuleRepository;
    private final SpecialtyRepository specialtyRepository;
    private final UserRepository userRepository;

    public List<LawyerProfile> listApprovedLawyers() {
        return lawyerProfileRepository.findByApprovalStatus(ProfileApprovalStatus.APPROVED);
    }

    public LawyerProfile getLawyer(Long id) {
        LawyerProfile profile = lawyerProfileRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer profile not found"));
        if (profile.getApprovalStatus() != ProfileApprovalStatus.APPROVED) {
            User currentUser = currentUserOrNull();
            boolean canViewPendingProfile = currentUser != null
                && (currentUser.getRole() == Role.ADMIN || currentUser.getId().equals(profile.getUser().getId()));
            if (!canViewPendingProfile) {
                throw new IllegalArgumentException("Lawyer profile is not publicly available");
            }
        }
        return profile;
    }

    public LawyerProfile updateOwnProfile(LawyerProfileRequest request) {
        User currentUser = currentUser();
        LawyerProfile profile = lawyerProfileRepository.findByUser(currentUser)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer profile not found"));
        profile.setBio(request.bio());
        profile.setCity(request.city());
        profile.setState(request.state());
        profile.setYearsOfExperience(request.yearsOfExperience());
        profile.setLanguages(request.languages());
        profile.setConsultationFee(request.consultationFee());
        profile.setSpecialties(Set.copyOf(specialtyRepository.findAllById(request.specialtyIds())));
        return lawyerProfileRepository.save(profile);
    }

    public LawyerProfile ownProfile() {
        User currentUser = currentUser();
        return lawyerProfileRepository.findByUser(currentUser)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer profile not found"));
    }

    public AvailabilityRule addAvailability(AvailabilityRequest request) {
        User currentUser = currentUser();
        LawyerProfile profile = lawyerProfileRepository.findByUser(currentUser)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer profile not found"));
        AvailabilityRule rule = new AvailabilityRule();
        rule.setLawyerProfile(profile);
        rule.setDayOfWeek(DayOfWeek.valueOf(request.dayOfWeek().toUpperCase()));
        rule.setStartTime(LocalTime.parse(request.startTime()));
        rule.setEndTime(LocalTime.parse(request.endTime()));
        rule.setSlotDurationMinutes(request.slotDurationMinutes());
        return availabilityRuleRepository.save(rule);
    }

    public List<AvailabilityRule> ownAvailability() {
        User currentUser = currentUser();
        LawyerProfile profile = lawyerProfileRepository.findByUser(currentUser)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer profile not found"));
        return availabilityRuleRepository.findByLawyerProfileId(profile.getId());
    }

    public List<Specialty> listSpecialties() {
        return specialtyRepository.findAll();
    }

    public List<LawyerProfile> search(String keyword, String specialty, String state, Double maxFee) {
        return listApprovedLawyers().stream()
            .filter(profile -> matchesKeyword(profile, keyword))
            .filter(profile -> specialty == null || profile.getSpecialties().stream().anyMatch(item -> item.getName().equalsIgnoreCase(specialty)))
            .filter(profile -> state == null || profile.getState().equalsIgnoreCase(state))
            .filter(profile -> maxFee == null || profile.getConsultationFee() <= maxFee)
            .toList();
    }

    private boolean matchesKeyword(LawyerProfile profile, String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return true;
        }
        String normalized = keyword.toLowerCase();
        return profile.getUser().getFullName().toLowerCase().contains(normalized)
            || profile.getBio().toLowerCase().contains(normalized)
            || profile.getSpecialties().stream().anyMatch(item -> item.getName().toLowerCase().contains(normalized));
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private User currentUserOrNull() {
        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            return null;
        }
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        if (email == null || "anonymousUser".equals(email)) {
            return null;
        }
        return userRepository.findByEmail(email).orElse(null);
    }
}
