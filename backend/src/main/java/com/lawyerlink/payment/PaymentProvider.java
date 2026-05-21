package com.lawyerlink.payment;

public interface PaymentProvider {
    PaymentInitialization initialize(Payment payment);
    boolean verify(String reference);
}
