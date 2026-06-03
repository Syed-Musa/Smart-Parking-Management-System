package com.smart_tech.smart_parking_system.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smart_tech.smart_parking_system.entity.Reservation;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

	List<Reservation> findByUserIdOrderByCreatedAtDesc(Long userId);

	List<Reservation> findAllByOrderByCreatedAtDesc();

	Optional<Reservation> findByReservationCode(String reservationCode);

	boolean existsByReservationCode(String reservationCode);
}
