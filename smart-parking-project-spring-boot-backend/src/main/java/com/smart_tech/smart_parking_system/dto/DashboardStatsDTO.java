package com.smart_tech.smart_parking_system.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {

	private long totalSlots;
	private long occupiedSlots;
	private long freeSlots;
	private int occupancyRate;

	private long totalBookings;
	private long activeBookings;
	private long todayBookings;
	private int bookingTrend;

	private double totalRevenue;
	private double todayRevenue;

	private List<DailyTrafficDTO> weeklyTraffic;
	private List<DailyRevenueDTO> revenueByDay;
	private List<DashboardActivityDTO> recentActivity;
}
