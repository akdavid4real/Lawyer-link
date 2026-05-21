package com.lawyerlink.contact;

import com.lawyerlink.contact.dto.ContactInquiryRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContactInquiryService {

    private final ContactInquiryRepository contactInquiryRepository;

    public ContactInquiry create(ContactInquiryRequest request) {
        ContactInquiry inquiry = new ContactInquiry();
        inquiry.setFullName(request.fullName());
        inquiry.setEmail(request.email());
        inquiry.setPhone(request.phone());
        inquiry.setLegalArea(request.legalArea());
        inquiry.setSubject(request.subject());
        inquiry.setMessage(request.message());
        inquiry.setCreatedAt(LocalDateTime.now());
        inquiry.setResolved(false);
        return contactInquiryRepository.save(inquiry);
    }

    public List<ContactInquiry> list() {
        return contactInquiryRepository.findAllByOrderByCreatedAtDesc();
    }

    public ContactInquiry markResolved(Long inquiryId) {
        ContactInquiry inquiry = contactInquiryRepository.findById(inquiryId)
            .orElseThrow(() -> new IllegalArgumentException("Inquiry not found"));
        inquiry.setResolved(true);
        return contactInquiryRepository.save(inquiry);
    }
}
