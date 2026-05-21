package com.lawyerlink.lawyer;

import com.lawyerlink.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LawyerProfileRepository extends JpaRepository<LawyerProfile, Long> {
    Optional<LawyerProfile> findByUser(User user);
    List<LawyerProfile> findByApprovalStatus(ProfileApprovalStatus approvalStatus);
    long countByApprovalStatus(ProfileApprovalStatus approvalStatus);
}
