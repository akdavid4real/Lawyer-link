package com.lawyerlink.lawyer;

import com.lawyerlink.common.ApiMappers;
import com.lawyerlink.lawyer.dto.AvailabilityRequest;
import com.lawyerlink.lawyer.dto.AvailabilityResponse;
import com.lawyerlink.lawyer.dto.LawyerProfileRequest;
import com.lawyerlink.lawyer.dto.LawyerProfileResponse;
import com.lawyerlink.lawyer.dto.SpecialtyResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class LawyerController {

    private final LawyerService lawyerService;

    @GetMapping("/api/lawyers")
    public List<LawyerProfileResponse> listLawyers(
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) String specialty,
        @RequestParam(required = false) String state,
        @RequestParam(required = false) Double maxFee
    ) {
        return lawyerService.search(keyword, specialty, state, maxFee).stream()
            .map(ApiMappers::toLawyerProfileResponse)
            .toList();
    }

    @GetMapping("/api/lawyers/{id}")
    public LawyerProfileResponse getLawyer(@PathVariable Long id) {
        return ApiMappers.toLawyerProfileResponse(lawyerService.getLawyer(id));
    }

    @GetMapping("/api/specialties")
    public List<SpecialtyResponse> listSpecialties() {
        return lawyerService.listSpecialties().stream()
            .map(ApiMappers::toSpecialtyResponse)
            .toList();
    }

    @PutMapping("/api/lawyers/me")
    @PreAuthorize("hasRole('LAWYER')")
    public LawyerProfileResponse updateOwnProfile(@Valid @RequestBody LawyerProfileRequest request) {
        return ApiMappers.toLawyerProfileResponse(lawyerService.updateOwnProfile(request));
    }

    @GetMapping("/api/lawyers/me")
    @PreAuthorize("hasRole('LAWYER')")
    public LawyerProfileResponse ownProfile() {
        return ApiMappers.toLawyerProfileResponse(lawyerService.ownProfile());
    }

    @GetMapping("/api/lawyers/me/availability")
    @PreAuthorize("hasRole('LAWYER')")
    public List<AvailabilityResponse> ownAvailability() {
        return lawyerService.ownAvailability().stream()
            .map(ApiMappers::toAvailabilityResponse)
            .toList();
    }

    @PostMapping("/api/lawyers/me/availability")
    @PreAuthorize("hasRole('LAWYER')")
    public AvailabilityResponse addAvailability(@Valid @RequestBody AvailabilityRequest request) {
        return ApiMappers.toAvailabilityResponse(lawyerService.addAvailability(request));
    }
}
