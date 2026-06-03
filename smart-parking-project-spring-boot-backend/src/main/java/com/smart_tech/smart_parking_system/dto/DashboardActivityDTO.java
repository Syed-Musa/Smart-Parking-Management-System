package com.smart_tech.smart_parking_system.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardActivityDTO {

	private String id;
	private String activityType;
	private String vehicleNumber;
	private String slotNumber;
	private LocalDateTime entryTime;
	private LocalDateTime exitTime;
	private String status;
	private Double amount;
}
