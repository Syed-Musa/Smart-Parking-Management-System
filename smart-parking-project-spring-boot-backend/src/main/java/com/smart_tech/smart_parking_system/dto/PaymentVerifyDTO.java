package com.smart_tech.smart_parking_system.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentVerifyDTO {
    private String ticketId;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
}
