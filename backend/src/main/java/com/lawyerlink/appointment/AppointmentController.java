package com.lawyerlink.appointment;

import com.lawyerlink.appointment.dto.AppointmentResponse;
import com.lawyerlink.appointment.dto.BookAppointmentRequest;
import com.lawyerlink.common.ApiMappers;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @PostMapping
    @PreAuthorize("hasRole('CLIENT')")
    public AppointmentResponse book(@Valid @RequestBody BookAppointmentRequest request) {
        return ApiMappers.toAppointmentResponse(appointmentService.book(request));
    }

    @GetMapping("/me")
    public List<AppointmentResponse> myAppointments() {
        return appointmentService.myAppointments().stream()
            .map(ApiMappers::toAppointmentResponse)
            .toList();
    }

    @PatchMapping("/{appointmentId}/complete")
    @PreAuthorize("hasAnyRole('LAWYER','ADMIN')")
    public AppointmentResponse markCompleted(@PathVariable Long appointmentId) {
        return ApiMappers.toAppointmentResponse(appointmentService.markCompleted(appointmentId));
    }

    @PatchMapping("/{appointmentId}/cancel")
    public AppointmentResponse cancel(@PathVariable Long appointmentId) {
        return ApiMappers.toAppointmentResponse(appointmentService.cancel(appointmentId));
    }
}
