package com.smart_tech.smart_parking_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smart_tech.smart_parking_system.dto.ReservationRequestDTO;
import com.smart_tech.smart_parking_system.dto.ReservationResponseDTO;
import com.smart_tech.smart_parking_system.entity.User;
import com.smart_tech.smart_parking_system.repository.UserRepository;
import com.smart_tech.smart_parking_system.service.ReservationService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

	private final ReservationService reservationService;
	private final UserRepository userRepository;

	@PostMapping("/reserve")
	@PreAuthorize("hasAnyAuthority('ROLE_USER', 'ROLE_ADMIN')")
	public ResponseEntity<?> reserve(@Valid @RequestBody ReservationRequestDTO dto) {
		ReservationResponseDTO response = reservationService.reserve(dto);
		return ResponseEntity.status(HttpStatus.CREATED).body(response);
	}

	@DeleteMapping("/{id}/cancel")
	@PreAuthorize("hasAnyAuthority('ROLE_USER', 'ROLE_ADMIN')")
	public ResponseEntity<?> cancel(@PathVariable Long id) {
		ReservationResponseDTO response = reservationService.cancel(id);
		return ResponseEntity.ok(response);
	}

	@GetMapping("/my")
	@PreAuthorize("hasAnyAuthority('ROLE_USER', 'ROLE_ADMIN')")
	public ResponseEntity<List<ReservationResponseDTO>> getMyReservations() {
		User user = userRepository.findByEmail(
				SecurityContextHolder.getContext().getAuthentication().getName())
				.orElseThrow(() -> new RuntimeException("User not found"));

		return ResponseEntity.ok(reservationService.getMyReservations(user.getId()));
	}

	@GetMapping("/available-slots")
	@PreAuthorize("hasAnyAuthority('ROLE_USER', 'ROLE_ADMIN')")
	public ResponseEntity<List<ReservationResponseDTO>> getAvailableSlots() {
		return ResponseEntity.ok(reservationService.getAvailableSlotsForUser());
	}

	@GetMapping("/all")
	@PreAuthorize("hasAuthority('ROLE_ADMIN')")
	public ResponseEntity<List<ReservationResponseDTO>> getAllReservations() {
		return ResponseEntity.ok(reservationService.getAllReservations());
	}
}
