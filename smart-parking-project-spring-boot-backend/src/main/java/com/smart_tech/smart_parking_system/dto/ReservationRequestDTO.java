package com.smart_tech.smart_parking_system.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReservationRequestDTO {

	@NotNull
	private Long slotId;

	@NotBlank
	private String vehicleNumber;

	@NotNull
	private LocalDateTime reservedFrom;

	@NotNull
	private LocalDateTime reservedUntil;
}
