package com.smart_tech.smart_parking_system.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smart_tech.smart_parking_system.dto.DailyRevenueDTO;
import com.smart_tech.smart_parking_system.dto.DailyTrafficDTO;
import com.smart_tech.smart_parking_system.dto.DashboardActivityDTO;
import com.smart_tech.smart_parking_system.dto.DashboardStatsDTO;
import com.smart_tech.smart_parking_system.entity.Booking;
import com.smart_tech.smart_parking_system.entity.ParkingTicket;
import com.smart_tech.smart_parking_system.enums.BookingStatus;
import com.smart_tech.smart_parking_system.enums.SlotStatus;
import com.smart_tech.smart_parking_system.repository.BookingRepository;
import com.smart_tech.smart_parking_system.repository.ParkingSlotRepository;
import com.smart_tech.smart_parking_system.repository.ParkingTicketRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardService {

	private final ParkingSlotRepository parkingSlotRepository;
	private final BookingRepository bookingRepository;
	private final ParkingTicketRepository parkingTicketRepository;

	@Transactional(readOnly = true)
	public DashboardStatsDTO getDashboardStats() {
		long totalSlots = parkingSlotRepository.count();
		long occupiedSlots = parkingSlotRepository.countByStatus(SlotStatus.OCCUPIED);
		long freeSlots = parkingSlotRepository.countByStatus(SlotStatus.AVAILABLE);
		int occupancyRate = totalSlots == 0
				? 0
				: (int) Math.round((occupiedSlots * 100.0) / totalSlots);

		long totalBookings = bookingRepository.count();
		long activeBookings = bookingRepository.countByStatus(BookingStatus.ACTIVE);

		LocalDateTime todayStart = LocalDate.now().atStartOfDay();
		LocalDateTime todayEnd = todayStart.plusDays(1);
		long todayBookings = bookingRepository.countByStartTimeGreaterThanEqualAndStartTimeLessThan(
				todayStart, todayEnd);

		LocalDateTime yesterdayStart = todayStart.minusDays(1);
		long yesterdayBookings = bookingRepository.countByStartTimeGreaterThanEqualAndStartTimeLessThan(
				yesterdayStart, todayStart);
		int bookingTrend = calculateTrend(todayBookings, yesterdayBookings);

		double totalRevenue = bookingRepository.sumCompletedRevenue();
		double todayRevenue = bookingRepository.sumRevenueBetween(todayStart, todayEnd);

		List<DailyTrafficDTO> weeklyTraffic = buildWeeklyTraffic();
		List<DailyRevenueDTO> revenueByDay = buildWeeklyRevenue();
		List<DashboardActivityDTO> recentActivity = buildRecentActivity();

		return DashboardStatsDTO.builder()
				.totalSlots(totalSlots)
				.occupiedSlots(occupiedSlots)
				.freeSlots(freeSlots)
				.occupancyRate(occupancyRate)
				.totalBookings(totalBookings)
				.activeBookings(activeBookings)
				.todayBookings(todayBookings)
				.bookingTrend(bookingTrend)
				.totalRevenue(totalRevenue)
				.todayRevenue(todayRevenue)
				.weeklyTraffic(weeklyTraffic)
				.revenueByDay(revenueByDay)
				.recentActivity(recentActivity)
				.build();
	}

	private int calculateTrend(long today, long yesterday) {
		if (yesterday == 0) {
			return today > 0 ? 100 : 0;
		}
		return (int) Math.round(((today - yesterday) * 100.0) / yesterday);
	}

	private List<DailyTrafficDTO> buildWeeklyTraffic() {
		List<DailyTrafficDTO> metrics = new ArrayList<>();
		LocalDate today = LocalDate.now();

		for (int i = 6; i >= 0; i--) {
			LocalDate day = today.minusDays(i);
			LocalDateTime start = day.atStartOfDay();
			LocalDateTime end = start.plusDays(1);

			long entries = bookingRepository.countByStartTimeGreaterThanEqualAndStartTimeLessThan(start, end);
			long exits = bookingRepository.countByEndTimeGreaterThanEqualAndEndTimeLessThan(start, end);

			metrics.add(new DailyTrafficDTO(dayLabel(day), entries, exits));
		}
		return metrics;
	}

	private List<DailyRevenueDTO> buildWeeklyRevenue() {
		List<DailyRevenueDTO> metrics = new ArrayList<>();
		LocalDate today = LocalDate.now();

		for (int i = 6; i >= 0; i--) {
			LocalDate day = today.minusDays(i);
			LocalDateTime start = day.atStartOfDay();
			LocalDateTime end = start.plusDays(1);
			double revenue = bookingRepository.sumRevenueBetween(start, end);
			metrics.add(new DailyRevenueDTO(dayLabel(day), revenue));
		}
		return metrics;
	}

	private List<DashboardActivityDTO> buildRecentActivity() {
		List<DashboardActivityDTO> bookingActivities = bookingRepository.findTop10ByOrderByStartTimeDesc()
				.stream()
				.map(this::mapBookingActivity)
				.toList();

		List<DashboardActivityDTO> ticketActivities = parkingTicketRepository.findTop10ByOrderByEntryTimeDesc()
				.stream()
				.map(this::mapTicketActivity)
				.toList();

		return Stream.concat(bookingActivities.stream(), ticketActivities.stream())
				.sorted(Comparator.comparing(DashboardActivityDTO::getEntryTime,
						Comparator.nullsLast(Comparator.reverseOrder())))
				.limit(10)
				.toList();
	}

	private DashboardActivityDTO mapBookingActivity(Booking booking) {
		String slotNumber = booking.getSlot() != null ? booking.getSlot().getSlotNumber() : null;
		String vehicleNumber = booking.getVehicle() != null
				? booking.getVehicle().getVehicleNumber()
				: "—";

		return DashboardActivityDTO.builder()
				.id(String.valueOf(booking.getId()))
				.activityType("BOOKING")
				.vehicleNumber(vehicleNumber)
				.slotNumber(slotNumber)
				.entryTime(booking.getStartTime())
				.exitTime(booking.getEndTime())
				.status(booking.getStatus() != null ? booking.getStatus().name() : null)
				.amount(booking.getAmount())
				.build();
	}

	private DashboardActivityDTO mapTicketActivity(ParkingTicket ticket) {
		return DashboardActivityDTO.builder()
				.id(ticket.getId())
				.activityType("TICKET")
				.vehicleNumber(ticket.getVehicleNumber())
				.slotNumber(ticket.getSlotNumber())
				.entryTime(ticket.getEntryTime())
				.exitTime(ticket.getExitTime())
				.status(ticket.getStatus() != null ? ticket.getStatus().name() : null)
				.amount(ticket.getAmount())
				.build();
	}

	private String dayLabel(LocalDate day) {
		return day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
	}
}
