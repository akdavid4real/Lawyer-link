package com.lawyerlink.contact;

import com.lawyerlink.contact.dto.ContactInquiryRequest;
import com.lawyerlink.contact.dto.ContactInquiryResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ContactInquiryController {

    private final ContactInquiryService contactInquiryService;

    @PostMapping("/api/contact")
    public ContactInquiryResponse create(@Valid @RequestBody ContactInquiryRequest request) {
        return toResponse(contactInquiryService.create(request));
    }

    @GetMapping("/api/admin/inquiries")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ContactInquiryResponse> list() {
        return contactInquiryService.list().stream().map(this::toResponse).toList();
    }

    @PatchMapping("/api/admin/inquiries/{inquiryId}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ContactInquiryResponse resolve(@PathVariable Long inquiryId) {
        return toResponse(contactInquiryService.markResolved(inquiryId));
    }

    private ContactInquiryResponse toResponse(ContactInquiry inquiry) {
        return new ContactInquiryResponse(
            inquiry.getId(),
            inquiry.getFullName(),
            inquiry.getEmail(),
            inquiry.getPhone(),
            inquiry.getLegalArea(),
            inquiry.getSubject(),
            inquiry.getMessage(),
            inquiry.getCreatedAt().toString(),
            inquiry.isResolved()
        );
    }
}
