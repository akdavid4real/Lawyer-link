package com.lawyerlink.lawyer;

import com.lawyerlink.lawyer.dto.AvailabilityRequest;
import com.lawyerlink.lawyer.dto.AvailableSlotResponse;
import com.lawyerlink.lawyer.dto.LawyerProfileRequest;
import com.lawyerlink.appointment.Appointment;
import com.lawyerlink.appointment.AppointmentRepository;
import com.lawyerlink.appointment.AppointmentStatus;
import com.lawyerlink.user.Role;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashSet;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LawyerService {

    private final LawyerProfileRepository lawyerProfileRepository;
    private final AvailabilityRuleRepository availabilityRuleRepository;
    private final SpecialtyRepository specialtyRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;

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
        if (request.specialtyIds().isEmpty()) {
            throw new IllegalArgumentException("At least one specialty is required");
        }
        HashSet<Specialty> specialties = new HashSet<>(specialtyRepository.findAllById(request.specialtyIds()));
        if (specialties.size() != request.specialtyIds().size()) {
            throw new IllegalArgumentException("One or more specialties were not found");
        }
        profile.setSpecialties(specialties);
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
        LocalTime startTime = LocalTime.parse(request.startTime());
        LocalTime endTime = LocalTime.parse(request.endTime());
        if (!endTime.isAfter(startTime)) {
            throw new IllegalArgumentException("Availability end time must be after start time");
        }
        if (request.slotDurationMinutes() < 15) {
            throw new IllegalArgumentException("Slot duration must be at least 15 minutes");
        }
        AvailabilityRule rule = new AvailabilityRule();
        rule.setLawyerProfile(profile);
        rule.setDayOfWeek(DayOfWeek.valueOf(request.dayOfWeek().toUpperCase()));
        rule.setStartTime(startTime);
        rule.setEndTime(endTime);
        rule.setSlotDurationMinutes(request.slotDurationMinutes());
        return availabilityRuleRepository.save(rule);
    }

    public List<AvailabilityRule> ownAvailability() {
        User currentUser = currentUser();
        LawyerProfile profile = lawyerProfileRepository.findByUser(currentUser)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer profile not found"));
        return availabilityRuleRepository.findByLawyerProfileId(profile.getId());
    }

    public AvailabilityRule toggleAvailability(Long availabilityId) {
        User currentUser = currentUser();
        AvailabilityRule rule = availabilityRuleRepository.findById(availabilityId)
            .orElseThrow(() -> new IllegalArgumentException("Availability rule not found"));
        if (!rule.getLawyerProfile().getUser().getId().equals(currentUser.getId())) {
            throw new IllegalArgumentException("You do not have access to this availability rule");
        }
        rule.setActive(!rule.isActive());
        return availabilityRuleRepository.save(rule);
    }

    public void deleteAvailability(Long availabilityId) {
        User currentUser = currentUser();
        AvailabilityRule rule = availabilityRuleRepository.findById(availabilityId)
            .orElseThrow(() -> new IllegalArgumentException("Availability rule not found"));
        if (!rule.getLawyerProfile().getUser().getId().equals(currentUser.getId())) {
            throw new IllegalArgumentException("You do not have access to this availability rule");
        }
        availabilityRuleRepository.delete(rule);
    }

    public List<AvailableSlotResponse> availableSlots(Long lawyerProfileId, int days, int durationMinutes) {
        if (days < 1 || days > 60) {
            throw new IllegalArgumentException("Slot lookup days must be between 1 and 60");
        }
        if (durationMinutes < 15) {
            throw new IllegalArgumentException("Duration must be at least 15 minutes");
        }
        LawyerProfile profile = lawyerProfileRepository.findById(lawyerProfileId)
            .filter(item -> item.getApprovalStatus() == ProfileApprovalStatus.APPROVED)
            .orElseThrow(() -> new IllegalArgumentException("Lawyer is not available for booking"));
        List<AvailabilityRule> rules = availabilityRuleRepository.findByLawyerProfileId(profile.getId()).stream()
            .filter(AvailabilityRule::isActive)
            .toList();
        List<Appointment> appointments = appointmentRepository.findByLawyerProfile_Id(profile.getId()).stream()
            .filter(appointment -> appointment.getStatus() != AppointmentStatus.CANCELLED)
            .toList();
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();
        return today.datesUntil(today.plusDays(days))
            .flatMap(date -> rules.stream()
                .filter(rule -> rule.getDayOfWeek() == date.getDayOfWeek())
                .flatMap(rule -> slotsForRule(date, rule, durationMinutes, now, appointments).stream()))
            .toList();
    }

    private List<AvailableSlotResponse> slotsForRule(
        LocalDate date,
        AvailabilityRule rule,
        int durationMinutes,
        LocalDateTime now,
        List<Appointment> appointments
    ) {
        List<AvailableSlotResponse> slots = new java.util.ArrayList<>();
        LocalDateTime startsAt = LocalDateTime.of(date, rule.getStartTime());
        LocalDateTime ruleEndsAt = LocalDateTime.of(date, rule.getEndTime());
        while (!startsAt.plusMinutes(durationMinutes).isAfter(ruleEndsAt)) {
            LocalDateTime endsAt = startsAt.plusMinutes(durationMinutes);
            LocalDateTime candidateStart = startsAt;
            boolean overlaps = appointments.stream().anyMatch(appointment -> {
                LocalDateTime appointmentStart = appointment.getScheduledAt();
                LocalDateTime appointmentEnd = appointmentStart.plusMinutes(appointment.getDurationMinutes());
                return candidateStart.isBefore(appointmentEnd) && endsAt.isAfter(appointmentStart);
            });
            if (startsAt.isAfter(now) && !overlaps) {
                slots.add(new AvailableSlotResponse(startsAt.toString(), endsAt.toString(), durationMinutes));
            }
            startsAt = startsAt.plusMinutes(rule.getSlotDurationMinutes());
        }
        return slots;
    }

    public List<Specialty> listSpecialties() {
        return specialtyRepository.findAll();
    }

    public List<LawyerProfile> search(String keyword, String specialty, String state, Double maxFee) {
        return listApprovedLawyers().stream()
            .filter(profile -> matchesKeyword(profile, keyword))
            .filter(profile -> specialty == null || specialty.isBlank() || profile.getSpecialties().stream().anyMatch(item -> item.getName().equalsIgnoreCase(specialty)))
            .filter(profile -> state == null || state.isBlank() || (profile.getState() != null && profile.getState().equalsIgnoreCase(state)))
            .filter(profile -> maxFee == null || (profile.getConsultationFee() != null && profile.getConsultationFee() <= maxFee))
            .toList();
    }

    private boolean matchesKeyword(LawyerProfile profile, String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return true;
        }
        String normalized = keyword.toLowerCase();
        String fullName = profile.getUser().getFullName() == null ? "" : profile.getUser().getFullName();
        String bio = profile.getBio() == null ? "" : profile.getBio();
        return fullName.toLowerCase().contains(normalized)
            || bio.toLowerCase().contains(normalized)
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
