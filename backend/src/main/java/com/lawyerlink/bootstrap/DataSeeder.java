package com.lawyerlink.bootstrap;

import com.lawyerlink.lawyer.Specialty;
import com.lawyerlink.lawyer.SpecialtyRepository;
import com.lawyerlink.user.AccountStatus;
import com.lawyerlink.user.Role;
import com.lawyerlink.user.User;
import com.lawyerlink.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final SpecialtyRepository specialtyRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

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

        if (userRepository.findByEmail("admin@lawyerlink.com").isEmpty()) {
            User admin = new User();
            admin.setFullName("Platform Admin");
            admin.setEmail("admin@lawyerlink.com");
            admin.setPassword(passwordEncoder.encode("Admin123!"));
            admin.setRole(Role.ADMIN);
            admin.setStatus(AccountStatus.ACTIVE);
            admin.setEmailVerified(true);
            userRepository.save(admin);
        }
    }
}
