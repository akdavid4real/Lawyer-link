package com.lawyerlink.lawyer;

import com.lawyerlink.common.ApiMappers;
import com.lawyerlink.lawyer.dto.AvailableSlotResponse;
import com.lawyerlink.lawyer.dto.AvailabilityRequest;
import com.lawyerlink.lawyer.dto.AvailabilityResponse;
import com.lawyerlink.lawyer.dto.LawyerProfileRequest;
import com.lawyerlink.lawyer.dto.LawyerProfileResponse;
import com.lawyerlink.lawyer.dto.SpecialtyResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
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

    @GetMapping("/api/lawyers/{id}/slots")
    public List<AvailableSlotResponse> availableSlots(
        @PathVariable Long id,
        @RequestParam(defaultValue = "14") int days,
        @RequestParam(defaultValue = "60") int durationMinutes
    ) {
        return lawyerService.availableSlots(id, days, durationMinutes);
    }

    @GetMapping("/api/specialties")
    public List<SpecialtyResponse> listSpecialties() {
        return lawyerService.listSpecialties().stream()
            .map(ApiMappers::toSpecialtyResponse)
            .toList();
    }

    @PutMapping("/api/lawyers/me")
    public LawyerProfileResponse updateOwnProfile(@Valid @RequestBody LawyerProfileRequest request) {
        return ApiMappers.toLawyerProfileResponse(lawyerService.updateOwnProfile(request));
    }

    @PostMapping("/api/lawyers/me/profile")
    public LawyerProfileResponse saveOwnProfile(@Valid @RequestBody LawyerProfileRequest request) {
        return ApiMappers.toLawyerProfileResponse(lawyerService.updateOwnProfile(request));
    }

    @GetMapping("/api/lawyers/me")
    public LawyerProfileResponse ownProfile() {
        return ApiMappers.toLawyerProfileResponse(lawyerService.ownProfile());
    }

    @GetMapping("/api/lawyers/me/availability")
    public List<AvailabilityResponse> ownAvailability() {
        return lawyerService.ownAvailability().stream()
            .map(ApiMappers::toAvailabilityResponse)
            .toList();
    }

    @PostMapping("/api/lawyers/me/availability")
    public AvailabilityResponse addAvailability(@Valid @RequestBody AvailabilityRequest request) {
        return ApiMappers.toAvailabilityResponse(lawyerService.addAvailability(request));
    }

    @PatchMapping("/api/lawyers/me/availability/{availabilityId}/toggle")
    public AvailabilityResponse toggleAvailability(@PathVariable Long availabilityId) {
        return ApiMappers.toAvailabilityResponse(lawyerService.toggleAvailability(availabilityId));
    }

    @DeleteMapping("/api/lawyers/me/availability/{availabilityId}")
    public void deleteAvailability(@PathVariable Long availabilityId) {
        lawyerService.deleteAvailability(availabilityId);
    }
}
