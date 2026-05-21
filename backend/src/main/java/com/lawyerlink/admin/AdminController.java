package com.lawyerlink.admin;

import com.lawyerlink.admin.dto.AdminDashboardResponse;
import com.lawyerlink.common.ApiMappers;
import com.lawyerlink.lawyer.dto.LawyerProfileResponse;
import com.lawyerlink.lawyer.dto.SpecialtyResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/lawyers/pending")
    public List<LawyerProfileResponse> pendingLawyers() {
        return adminService.pendingLawyers().stream()
            .map(ApiMappers::toLawyerProfileResponse)
            .toList();
    }

    @PatchMapping("/lawyers/{lawyerProfileId}/approve")
    public LawyerProfileResponse approve(@PathVariable Long lawyerProfileId) {
        return ApiMappers.toLawyerProfileResponse(adminService.approve(lawyerProfileId));
    }

    @PatchMapping("/lawyers/{lawyerProfileId}/reject")
    public LawyerProfileResponse reject(@PathVariable Long lawyerProfileId) {
        return ApiMappers.toLawyerProfileResponse(adminService.reject(lawyerProfileId));
    }

    @PostMapping("/specialties")
    public SpecialtyResponse addSpecialty(@RequestBody Map<String, String> payload) {
        return ApiMappers.toSpecialtyResponse(adminService.addSpecialty(payload.get("name")));
    }

    @GetMapping("/dashboard")
    public AdminDashboardResponse dashboard() {
        return ApiMappers.toAdminDashboardResponse(adminService.dashboard());
    }
}
