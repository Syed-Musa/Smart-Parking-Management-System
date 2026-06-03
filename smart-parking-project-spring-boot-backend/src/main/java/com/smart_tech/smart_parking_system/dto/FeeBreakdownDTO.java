package com.smart_tech.smart_parking_system.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeBreakdownDTO {

	private String vehicleCategory;
	private long durationMinutes;
	private String durationLabel;
	private double firstThirtyMinutesRate;
	private double upToOneHourRate;
	private double additionalHourRate;
	private int additionalHours;
	private double additionalCharge;
	private double totalAmount;
	private String pricingNote;
}
