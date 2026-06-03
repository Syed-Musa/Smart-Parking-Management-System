package com.smart_tech.smart_parking_system.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.smart_tech.smart_parking_system.entity.Booking;
import com.smart_tech.smart_parking_system.enums.BookingStatus;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

	Optional<Booking> findByVehicleVehicleNumberAndStatus(
			String vehicleNumber,
			BookingStatus status);

	long countByStatus(BookingStatus status);

	long countByStartTimeGreaterThanEqualAndStartTimeLessThan(
			LocalDateTime start,
			LocalDateTime end);

	@Query("SELECT COALESCE(SUM(b.amount), 0) FROM Booking b WHERE b.status = com.smart_tech.smart_parking_system.enums.BookingStatus.COMPLETED")
	double sumCompletedRevenue();

	@Query("SELECT COALESCE(SUM(b.amount), 0) FROM Booking b WHERE b.status = com.smart_tech.smart_parking_system.enums.BookingStatus.COMPLETED AND b.endTime >= :start AND b.endTime < :end")
	double sumRevenueBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

	long countByEndTimeGreaterThanEqualAndEndTimeLessThan(
			LocalDateTime start,
			LocalDateTime end);

	List<Booking> findTop10ByOrderByStartTimeDesc();

	Optional<Booking> findBySlotIdAndStatus(Long slotId, BookingStatus status);
}
