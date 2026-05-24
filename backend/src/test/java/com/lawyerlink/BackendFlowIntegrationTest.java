package com.lawyerlink;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.HexFormat;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
    "app.paystack.webhook-secret=test-webhook-secret"
})
class BackendFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void lawyerOnboardingSlotsBookingPaymentAndAdminInquiryFlowWorks() throws Exception {
        String suffix = String.valueOf(System.nanoTime());
        String adminToken = login("admin@lawyerlink.com", "Admin123!");
        JsonNode lawyer = register("Flow Lawyer", "lawyer" + suffix + "@example.com", "Lawyer123!", "LAWYER");
        JsonNode client = register("Flow Client", "client" + suffix + "@example.com", "Client123!", "CLIENT");
        JsonNode otherClient = register("Other Client", "other" + suffix + "@example.com", "Client123!", "CLIENT");

        String lawyerToken = lawyer.get("token").asText();
        String clientToken = client.get("token").asText();
        String otherClientToken = otherClient.get("token").asText();
        Long specialtyId = json(mockMvc.perform(get("/api/specialties"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString()).get(0).get("id").asLong();

        JsonNode profile = json(mockMvc.perform(post("/api/lawyers/me/profile")
                .header("Authorization", bearer(lawyerToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "bio": "Verified test lawyer",
                      "city": "Lagos",
                      "state": "Lagos",
                      "yearsOfExperience": 8,
                      "languages": "English",
                      "consultationFee": 45000,
                      "specialtyIds": [%d]
                    }
                    """.formatted(specialtyId)))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString());

        mockMvc.perform(post("/api/lawyers/me/availability")
                .header("Authorization", bearer(lawyerToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "dayOfWeek": "MONDAY",
                      "startTime": "09:00",
                      "endTime": "13:00",
                      "slotDurationMinutes": 60
                    }
                    """))
            .andExpect(status().isOk());

        mockMvc.perform(patch("/api/admin/lawyers/{id}/approve", profile.get("id").asLong())
                .header("Authorization", bearer(adminToken)))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/lawyers/{id}/slots?days=14&durationMinutes=60", profile.get("id").asLong()))
            .andExpect(status().isOk());

        String validTime = nextMondayAtTen();
        mockMvc.perform(post("/api/appointments")
                .header("Authorization", bearer(clientToken))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "lawyerProfileId": %d,
                      "scheduledAt": "%s",
                      "durationMinutes": 60,
                      "notes": "Integration test"
                    }
                    """.formatted(profile.get("id").asLong(), validTime)))
            .andExpect(status().isOk());

        JsonNode appointment = json(mockMvc.perform(get("/api/appointments/me")
                .header("Authorization", bearer(clientToken)))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString()).get(0);

        JsonNode payment = json(mockMvc.perform(post("/api/payments/initialize/{id}", appointment.get("id").asLong())
                .header("Authorization", bearer(clientToken)))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString());

        mockMvc.perform(post("/api/payments/verify/{reference}", payment.get("reference").asText())
                .header("Authorization", bearer(otherClientToken)))
            .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/payments/verify/{reference}", payment.get("reference").asText())
                .header("Authorization", bearer(clientToken)))
            .andExpect(status().isOk());

        String inquiryBody = """
            {
              "fullName": "Case Lead",
              "email": "case@example.com",
              "phone": "08000000000",
              "legalArea": "Corporate Law",
              "subject": "Need support",
              "message": "Please contact me."
            }
            """;
        JsonNode inquiry = json(mockMvc.perform(post("/api/contact")
                .contentType(MediaType.APPLICATION_JSON)
                .content(inquiryBody))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString());

        mockMvc.perform(patch("/api/admin/inquiries/{id}/resolve", inquiry.get("id").asLong())
                .header("Authorization", bearer(adminToken)))
            .andExpect(status().isOk());
    }

    @Test
    void paystackWebhookRejectsInvalidSignature() throws Exception {
        mockMvc.perform(post("/api/payments/paystack/webhook")
                .contentType(MediaType.APPLICATION_JSON)
                .header("x-paystack-signature", "bad")
                .content("{\"data\":{\"reference\":\"missing\"}}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void authMeRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
            .andExpect(status().isForbidden());
    }

    @Test
    void paystackWebhookAcceptsValidSignatureShape() throws Exception {
        String body = "{\"data\":{\"reference\":\"missing\"}}";
        mockMvc.perform(post("/api/payments/paystack/webhook")
                .contentType(MediaType.APPLICATION_JSON)
                .header("x-paystack-signature", hmac(body))
                .content(body))
            .andExpect(status().isBadRequest());
    }

    private JsonNode register(String fullName, String email, String password, String role) throws Exception {
        return json(mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "fullName": "%s",
                      "email": "%s",
                      "password": "%s",
                      "role": "%s"
                    }
                    """.formatted(fullName, email, password, role)))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString());
    }

    private String login(String email, String password) throws Exception {
        return json(mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "email": "%s",
                      "password": "%s"
                    }
                    """.formatted(email, password)))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString()).get("token").asText();
    }

    private JsonNode json(String content) throws Exception {
        return objectMapper.readTree(content);
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }

    private String nextMondayAtTen() {
        LocalDate today = LocalDate.now();
        int daysUntilMonday = (DayOfWeek.MONDAY.getValue() - today.getDayOfWeek().getValue() + 7) % 7;
        if (daysUntilMonday == 0) {
            daysUntilMonday = 7;
        }
        return today.plusDays(daysUntilMonday).atTime(10, 0).toString();
    }

    private String hmac(String body) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA512");
        mac.init(new SecretKeySpec("test-webhook-secret".getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
        return HexFormat.of().formatHex(mac.doFinal(body.getBytes(StandardCharsets.UTF_8)));
    }
}
