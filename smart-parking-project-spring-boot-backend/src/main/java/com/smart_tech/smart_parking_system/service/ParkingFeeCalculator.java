package com.smart_tech.smart_parking_system.service;

import org.springframework.stereotype.Component;

import com.smart_tech.smart_parking_system.dto.FeeBreakdownDTO;
import com.smart_tech.smart_parking_system.enums.VehicleType;

import lombok.Getter;

@Component
public class ParkingFeeCalculator {

	@Getter
	public static class FeeResult {
		private final double amount;
		private final long durationMinutes;
		private final FeeBreakdownDTO breakdown;

		public FeeResult(double amount, long durationMinutes, FeeBreakdownDTO breakdown) {
			this.amount = amount;
			this.durationMinutes = durationMinutes;
			this.breakdown = breakdown;
		}
	}

	public FeeResult calculate(VehicleType vehicleType, long durationMinutes) {
		long minutes = Math.max(1, durationMinutes);
		VehicleCategory category = mapCategory(vehicleType);
		double amount = computeAmount(category, minutes);
		FeeBreakdownDTO breakdown = buildBreakdown(category, minutes, amount);
		return new FeeResult(amount, minutes, breakdown);
	}

	private enum VehicleCategory {
		CAR("Car", 20, 40, 30),
		MOTORCYCLE("Motorcycle", 10, 20, 15),
		TRUCK("Truck", 40, 80, 50);

		final String label;
		final double firstThirty;
		final double upToOneHour;
		final double perAdditionalHour;

		VehicleCategory(String label, double firstThirty, double upToOneHour, double perAdditionalHour) {
			this.label = label;
			this.firstThirty = firstThirty;
			this.upToOneHour = upToOneHour;
			this.perAdditionalHour = perAdditionalHour;
		}
	}

	private VehicleCategory mapCategory(VehicleType type) {
		if (type == null) {
			return VehicleCategory.CAR;
		}
		return switch (type) {
			case BIKE -> VehicleCategory.MOTORCYCLE;
			case AUTO -> VehicleCategory.TRUCK;
			default -> VehicleCategory.CAR;
		};
	}

	private double computeAmount(VehicleCategory category, long minutes) {
		if (minutes <= 30) {
			return category.firstThirty;
		}
		if (minutes <= 60) {
			return category.upToOneHour;
		}
		long extraMinutes = minutes - 60;
		int additionalHours = (int) Math.ceil(extraMinutes / 60.0);
		return category.upToOneHour + (additionalHours * category.perAdditionalHour);
	}

	private FeeBreakdownDTO buildBreakdown(VehicleCategory category, long minutes, double total) {
		int additionalHours = 0;
		double additionalCharge = 0;
		String pricingNote;

		if (minutes <= 30) {
			pricingNote = "First 30 minutes";
		} else if (minutes <= 60) {
			pricingNote = "Up to 1 hour";
		} else {
			additionalHours = (int) Math.ceil((minutes - 60) / 60.0);
			additionalCharge = additionalHours * category.perAdditionalHour;
			pricingNote = additionalHours + " additional hour(s) @ ₹"
					+ (int) category.perAdditionalHour + "/hr";
		}

		return FeeBreakdownDTO.builder()
				.vehicleCategory(category.label)
				.durationMinutes(minutes)
				.durationLabel(formatDuration(minutes))
				.firstThirtyMinutesRate(category.firstThirty)
				.upToOneHourRate(category.upToOneHour)
				.additionalHourRate(category.perAdditionalHour)
				.additionalHours(additionalHours)
				.additionalCharge(additionalCharge)
				.totalAmount(total)
				.pricingNote(pricingNote)
				.build();
	}

	private String formatDuration(long minutes) {
		if (minutes < 60) {
			return minutes + " min";
		}
		long h = minutes / 60;
		long m = minutes % 60;
		return m > 0 ? h + "h " + m + "m" : h + "h";
	}
}
