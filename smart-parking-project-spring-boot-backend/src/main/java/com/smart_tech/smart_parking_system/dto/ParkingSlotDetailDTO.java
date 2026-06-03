package com.smart_tech.smart_parking_system.dto;

import java.time.LocalDateTime;

import com.smart_tech.smart_parking_system.enums.SlotStatus;
import com.smart_tech.smart_parking_system.enums.VehicleType;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParkingSlotDetailDTO {

	private Long id;
	private String slotNumber;
	private SlotStatus status;
	private VehicleType slotType;
	private String vehicleNumber;
	private String vehicleType;
	private LocalDateTime bookedSince;
	private Long bookingId;
}
