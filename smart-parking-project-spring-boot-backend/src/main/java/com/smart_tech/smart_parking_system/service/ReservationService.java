package com.smart_tech.smart_parking_system.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smart_tech.smart_parking_system.dto.ReservationRequestDTO;
import com.smart_tech.smart_parking_system.dto.ReservationResponseDTO;
import com.smart_tech.smart_parking_system.entity.ParkingSlot;
import com.smart_tech.smart_parking_system.entity.Reservation;
import com.smart_tech.smart_parking_system.entity.User;
import com.smart_tech.smart_parking_system.enums.ReservationStatus;
import com.smart_tech.smart_parking_system.enums.SlotStatus;
import com.smart_tech.smart_parking_system.repository.ParkingSlotRepository;
import com.smart_tech.smart_parking_system.repository.ReservationRepository;
import com.smart_tech.smart_parking_system.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReservationService {

	private static final String CODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
	private static final SecureRandom RANDOM = new SecureRandom();

	private final ReservationRepository reservationRepository;
	private final ParkingSlotRepository parkingSlotRepository;
	private final UserRepository userRepository;

	@Transactional
	public ReservationResponseDTO reserve(ReservationRequestDTO dto) {
		User user = getAuthenticatedUser();

		if (dto.getReservedFrom() == null || dto.getReservedUntil() == null) {
			throw new IllegalArgumentException("Reservation times are required");
		}
		if (!dto.getReservedFrom().isBefore(dto.getReservedUntil())) {
			throw new IllegalArgumentException("End time must be after start time");
		}
		// Allow 1 minute grace for clock skew between browser and server
		LocalDateTime now = LocalDateTime.now().minusMinutes(1);
		if (!dto.getReservedFrom().isAfter(now)) {
			throw new IllegalArgumentException("Start time must be in the future");
		}

		String vehicleNumber = dto.getVehicleNumber().trim().toUpperCase();
		if (vehicleNumber.isEmpty()) {
			throw new IllegalArgumentException("Vehicle number is required");
		}

		ParkingSlot slot = parkingSlotRepository.findById(dto.getSlotId())
				.orElseThrow(() -> new IllegalArgumentException("Parking slot not found"));

		if (slot.getStatus() != SlotStatus.AVAILABLE) {
			throw new IllegalArgumentException("Slot is not available for reservation");
		}

		slot.setStatus(SlotStatus.RESERVED);
		parkingSlotRepository.save(slot);

		Reservation reservation = new Reservation();
		reservation.setReservationCode(generateReservationCode());
		reservation.setUser(user);
		reservation.setSlot(slot);
		reservation.setVehicleNumber(vehicleNumber);
		reservation.setReservedFrom(dto.getReservedFrom());
		reservation.setReservedUntil(dto.getReservedUntil());
		reservation.setStatus(ReservationStatus.UPCOMING);

		Reservation saved = reservationRepository.save(reservation);
		return toResponse(saved);
	}

	@Transactional
	public ReservationResponseDTO cancel(Long reservationId) {
		User user = getAuthenticatedUser();

		Reservation reservation = reservationRepository.findById(reservationId)
				.orElseThrow(() -> new IllegalArgumentException("Reservation not found"));

		if (!reservation.getUser().getId().equals(user.getId())) {
			throw new IllegalArgumentException("You can only cancel your own reservations");
		}
		if (reservation.getStatus() != ReservationStatus.UPCOMING) {
			throw new IllegalArgumentException("Only upcoming reservations can be cancelled");
		}

		ParkingSlot slot = reservation.getSlot();
		slot.setStatus(SlotStatus.AVAILABLE);
		parkingSlotRepository.save(slot);

		reservation.setStatus(ReservationStatus.CANCELLED);
		Reservation saved = reservationRepository.save(reservation);
		return toResponse(saved);
	}

	public List<ReservationResponseDTO> getMyReservations(Long userId) {
		return reservationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
				.map(this::toResponse)
				.collect(Collectors.toList());
	}

	public List<ReservationResponseDTO> getAllReservations() {
		return reservationRepository.findAllByOrderByCreatedAtDesc().stream()
				.map(this::toResponse)
				.collect(Collectors.toList());
	}

	public List<ReservationResponseDTO> getAvailableSlotsForUser() {
		return parkingSlotRepository.findAll().stream()
				.filter(slot -> slot.getStatus() == SlotStatus.AVAILABLE)
				.map(slot -> ReservationResponseDTO.builder()
						.slotId(slot.getId())
						.slotNumber(slot.getSlotNumber())
						.slotType(slot.getSlotType() != null ? slot.getSlotType().name() : null)
						.build())
				.collect(Collectors.toList());
	}

	private String generateReservationCode() {
		String code;
		do {
			StringBuilder builder = new StringBuilder("RES-");
			for (int i = 0; i < 6; i++) {
				builder.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
			}
			code = builder.toString();
		} while (reservationRepository.existsByReservationCode(code));
		return code;
	}

	private User getAuthenticatedUser() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		if (authentication == null || authentication.getName() == null) {
			throw new IllegalArgumentException("User not authenticated");
		}
		return userRepository.findByEmail(authentication.getName())
				.orElseThrow(() -> new RuntimeException("User not found"));
	}

	private ReservationResponseDTO toResponse(Reservation reservation) {
		return ReservationResponseDTO.builder()
				.id(reservation.getId())
				.reservationCode(reservation.getReservationCode())
				.slotId(reservation.getSlot().getId())
				.slotNumber(reservation.getSlot().getSlotNumber())
				.slotType(reservation.getSlot().getSlotType() != null
						? reservation.getSlot().getSlotType().name()
						: null)
				.vehicleNumber(reservation.getVehicleNumber())
				.reservedFrom(reservation.getReservedFrom())
				.reservedUntil(reservation.getReservedUntil())
				.status(reservation.getStatus())
				.createdAt(reservation.getCreatedAt())
				.userEmail(reservation.getUser().getEmail())
				.userName(reservation.getUser().getName())
				.build();
	}
}
