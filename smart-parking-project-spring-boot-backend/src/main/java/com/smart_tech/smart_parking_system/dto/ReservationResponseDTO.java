package com.smart_tech.smart_parking_system.dto;

import java.time.LocalDateTime;

import com.smart_tech.smart_parking_system.enums.ReservationStatus;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ReservationResponseDTO {

	private Long id;
	private String reservationCode;
	private Long slotId;
	private String slotNumber;
	private String slotType;
	private String vehicleNumber;
	private LocalDateTime reservedFrom;
	private LocalDateTime reservedUntil;
	private ReservationStatus status;
	private LocalDateTime createdAt;
	private String userEmail;
	private String userName;
}
