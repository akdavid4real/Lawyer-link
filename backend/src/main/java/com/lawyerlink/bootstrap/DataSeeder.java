package com.lawyerlink.bootstrap;

import com.lawyerlink.lawyer.Specialty;
import com.lawyerlink.lawyer.AvailabilityRule;
import com.lawyerlink.lawyer.AvailabilityRuleRepository;
import com.lawyerlink.lawyer.LawyerProfile;
import com.lawyerlink.lawyer.LawyerProfileRepository;
import com.lawyerlink.lawyer.ProfileApprovalStatus;
import com.lawyerlink.lawyer.SpecialtyRepository;
import com.lawyerlink.user.AccountStatus;
import com.lawyerlink.user.Role;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final SpecialtyRepository specialtyRepository;
    private final LawyerProfileRepository lawyerProfileRepository;
    private final AvailabilityRuleRepository availabilityRuleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap.seed-default-admin:true}")
    private boolean seedDefaultAdmin;

    @Value("${app.bootstrap.default-admin-email:admin@lawyerlink.com}")
    private String defaultAdminEmail;

    @Value("${app.bootstrap.default-admin-password:Admin123!}")
    private String defaultAdminPassword;

    @Override
    public void run(String... args) {
        if (specialtyRepository.count() == 0) {
            List.of("Corporate Law", "Family Law", "Property Law", "Criminal Defense", "Employment Law")
                .forEach(name -> {
                    Specialty specialty = new Specialty();
                    specialty.setName(name);
                    specialtyRepository.save(specialty);
                });
        }

        if (seedDefaultAdmin && userRepository.findByEmail(defaultAdminEmail).isEmpty()) {
            User admin = new User();
            admin.setFullName("Platform Admin");
            admin.setEmail(defaultAdminEmail);
            admin.setPassword(passwordEncoder.encode(defaultAdminPassword));
            admin.setRole(Role.ADMIN);
            admin.setStatus(AccountStatus.ACTIVE);
            admin.setEmailVerified(true);
            userRepository.save(admin);
        }

        User demoLawyer = userRepository.findByEmail("lawyer@lawyerlink.com").orElseGet(() -> {
            User lawyer = new User();
            lawyer.setFullName("Demo Lawyer");
            lawyer.setEmail("lawyer@lawyerlink.com");
            lawyer.setPassword(passwordEncoder.encode("Lawyer123!"));
            lawyer.setPhone("08000000001");
            lawyer.setRole(Role.LAWYER);
            lawyer.setStatus(AccountStatus.ACTIVE);
            lawyer.setEmailVerified(true);
            return userRepository.save(lawyer);
        });

        LawyerProfile demoLawyerProfile = lawyerProfileRepository.findByUser(demoLawyer).orElseGet(() -> {
            LawyerProfile profile = new LawyerProfile();
            profile.setUser(demoLawyer);
            return profile;
        });
        demoLawyerProfile.setBio("Responsive legal support for business, family, and property matters.");
        demoLawyerProfile.setCity("Lagos");
        demoLawyerProfile.setState("Lagos");
        demoLawyerProfile.setYearsOfExperience(8);
        demoLawyerProfile.setLanguages("English");
        demoLawyerProfile.setConsultationFee(25000.0);
        demoLawyerProfile.setApprovalStatus(ProfileApprovalStatus.APPROVED);
        demoLawyerProfile.setSpecialties(Set.copyOf(specialtyRepository.findAll().stream().limit(2).toList()));
        demoLawyerProfile = lawyerProfileRepository.save(demoLawyerProfile);

        if (availabilityRuleRepository.findByLawyerProfileId(demoLawyerProfile.getId()).isEmpty()) {
            AvailabilityRule mondayMorning = new AvailabilityRule();
            mondayMorning.setLawyerProfile(demoLawyerProfile);
            mondayMorning.setDayOfWeek(DayOfWeek.MONDAY);
            mondayMorning.setStartTime(LocalTime.of(9, 0));
            mondayMorning.setEndTime(LocalTime.of(13, 0));
            mondayMorning.setSlotDurationMinutes(60);

            AvailabilityRule wednesdayMorning = new AvailabilityRule();
            wednesdayMorning.setLawyerProfile(demoLawyerProfile);
            wednesdayMorning.setDayOfWeek(DayOfWeek.WEDNESDAY);
            wednesdayMorning.setStartTime(LocalTime.of(10, 0));
            wednesdayMorning.setEndTime(LocalTime.of(14, 0));
            wednesdayMorning.setSlotDurationMinutes(60);

            availabilityRuleRepository.saveAll(List.of(mondayMorning, wednesdayMorning));
        }

        userRepository.findByEmail("client@lawyerlink.com").orElseGet(() -> {
            User client = new User();
            client.setFullName("Demo Client");
            client.setEmail("client@lawyerlink.com");
            client.setPassword(passwordEncoder.encode("Client123!"));
            client.setPhone("08000000002");
            client.setRole(Role.CLIENT);
            client.setStatus(AccountStatus.ACTIVE);
            client.setEmailVerified(true);
            return userRepository.save(client);
        });
    }
}
