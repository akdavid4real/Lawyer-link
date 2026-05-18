package com.lawyerlink.lawyer;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AvailabilityRuleRepository extends JpaRepository<AvailabilityRule, Long> {
    List<AvailabilityRule> findByLawyerProfileId(Long lawyerProfileId);
}
