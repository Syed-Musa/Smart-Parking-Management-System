package com.smart_tech.smart_parking_system.dto;

import java.time.LocalDateTime;

import com.smart_tech.smart_parking_system.enums.PaymentStatus;
import com.smart_tech.smart_parking_system.enums.TicketStatus;
import com.smart_tech.smart_parking_system.enums.VehicleType;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParkingTicketDTO {

	private String ticketId;
	private String vehicleNumber;
	private String slotNumber;
	private LocalDateTime entryTime;
	private LocalDateTime exitTime;
	private TicketStatus status;
	private VehicleType vehicleType;
	private Long durationMinutes;
	private Double amount;
	private PaymentStatus paymentStatus;
	private FeeBreakdownDTO feeBreakdown;
	private String razorpayOrderId;
	private String razorpayPaymentId;
	private String qrCode;
}
