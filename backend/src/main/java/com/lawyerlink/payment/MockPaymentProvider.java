package com.lawyerlink.payment;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.payments.mode", havingValue = "mock", matchIfMissing = true)
public class MockPaymentProvider implements PaymentProvider {

    @Override
    public PaymentInitialization initialize(Payment payment) {
        return new PaymentInitialization(
            payment.getReference(),
            payment.getProvider(),
            "https://checkout.paystack.com/" + payment.getReference(),
            payment.getAmount(),
            false
        );
    }

    @Override
    public boolean verify(String reference) {
        return true;
    }
}
