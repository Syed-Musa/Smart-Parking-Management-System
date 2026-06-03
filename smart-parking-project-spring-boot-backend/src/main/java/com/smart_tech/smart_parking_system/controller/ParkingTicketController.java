package com.smart_tech.smart_parking_system.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smart_tech.smart_parking_system.dto.ParkingTicketDTO;
import com.smart_tech.smart_parking_system.dto.ParkingTicketEntryResponseDTO;
import com.smart_tech.smart_parking_system.dto.PaymentVerifyDTO;
import com.smart_tech.smart_parking_system.entity.Vehicle;
import com.smart_tech.smart_parking_system.enums.VehicleType;
import com.smart_tech.smart_parking_system.repository.VehicleRepository;
import com.smart_tech.smart_parking_system.service.ParkingFeeCalculator;
import com.smart_tech.smart_parking_system.service.ParkingTicketService;
import com.smart_tech.smart_parking_system.service.RazorpayService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/tickets")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class ParkingTicketController {

	private final ParkingTicketService parkingTicketService;
	private final RazorpayService razorpayService;
	private final VehicleRepository vehicleRepository;
	private final ParkingFeeCalculator parkingFeeCalculator;

	@Value("${razorpay.key.id}")
	private String keyId;

	@GetMapping
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<List<ParkingTicketDTO>> getAllTickets() {
		return ResponseEntity.ok(parkingTicketService.getAllTickets());
	}

	@GetMapping("/mine")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER')")
	public ResponseEntity<List<ParkingTicketDTO>> getMyTickets() {
		return ResponseEntity.ok(parkingTicketService.getMyTickets());
	}

	@PostMapping("/entry")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<?> createTicket(@RequestBody Map<String, String> request) {
		String vehicleNumber = request.get("vehicleNumber");
		if (vehicleNumber == null || vehicleNumber.trim().isEmpty()) {
			return ResponseEntity.badRequest().body(Map.of("error", "Vehicle number is required"));
		}

		try {
			// Admin path: generates QR immediately, no payment gate
			ParkingTicketEntryResponseDTO response = parkingTicketService.createEntry(vehicleNumber, true);
			return ResponseEntity.status(HttpStatus.CREATED).body(response);
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		} catch (Exception e) {
			return ResponseEntity.internalServerError()
					.body(Map.of("error", "An error occurred during ticket creation."));
		}
	}

	@PostMapping("/initiate-payment")
	@PreAuthorize("hasRole('USER')")
	public ResponseEntity<?> initiatePayment(@RequestBody Map<String, String> request) {
		String vehicleNumber = request.get("vehicleNumber");
		if (vehicleNumber == null || vehicleNumber.trim().isEmpty()) {
			return ResponseEntity.badRequest().body(Map.of("error", "Vehicle number is required"));
		}

		try {
			String normalizedVehicle = vehicleNumber.trim().toUpperCase().replaceAll("\\s+", "");
			parkingTicketService.assertVehicleOwnedByCurrentUser(normalizedVehicle);
			VehicleType vehicleType = vehicleRepository.findByVehicleNumber(normalizedVehicle)
					.map(Vehicle::getVehicleType)
					.orElse(VehicleType.CAR);

			ParkingFeeCalculator.FeeResult feeResult = parkingFeeCalculator.calculate(vehicleType, 60);
			double amount = feeResult.getAmount();
			int amountInPaise = (int) (amount * 100);

			com.razorpay.Order order = razorpayService.createOrder(amountInPaise, "receipt_" + normalizedVehicle);
			String razorpayOrderId = order.get("id");

			com.smart_tech.smart_parking_system.entity.ParkingTicket ticket = 
					parkingTicketService.createPendingTicket(normalizedVehicle, razorpayOrderId);

			return ResponseEntity.ok(Map.of(
					"orderId", razorpayOrderId,
					"amount", amountInPaise,
					"currency", "INR",
					"keyId", keyId,
					"ticketId", ticket.getId()
			));
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		} catch (Exception e) {
			return ResponseEntity.internalServerError()
					.body(Map.of("error", "An error occurred during payment initiation: " + e.getMessage()));
		}
	}

	@PostMapping("/verify-payment")
	@PreAuthorize("hasRole('USER')")
	public ResponseEntity<?> verifyPayment(@RequestBody PaymentVerifyDTO dto) {
		boolean isValid = razorpayService.verifySignature(
				dto.getRazorpayOrderId(),
				dto.getRazorpayPaymentId(),
				dto.getRazorpaySignature()
		);

		if (!isValid) {
			// Trigger failure to release locked slot
			parkingTicketService.confirmPaymentFailed(dto.getTicketId());
			return ResponseEntity.badRequest().body(Map.of("error", "Signature verification failed. Payment invalid."));
		}

		try {
			ParkingTicketDTO ticket = parkingTicketService.markPaidAndGenerateQR(
					dto.getTicketId(),
					dto.getRazorpayPaymentId()
			);
			return ResponseEntity.ok(ticket);
		} catch (Exception e) {
			return ResponseEntity.internalServerError()
					.body(Map.of("error", "Error finalizing verified ticket: " + e.getMessage()));
		}
	}

	@PostMapping("/exit/{ticketId}")
	@PreAuthorize("hasAnyRole('ADMIN', 'USER')")
	public ResponseEntity<?> validateExit(@PathVariable String ticketId) {
		try {
			ParkingTicketDTO ticket = parkingTicketService.validateExit(ticketId);
			return ResponseEntity.ok(ticket);
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		} catch (Exception e) {
			return ResponseEntity.internalServerError()
					.body(Map.of("error", "An error occurred during exit validation."));
		}
	}

	@PostMapping("/{ticketId}/cancel-payment")
	@PreAuthorize("hasRole('USER')")
	public ResponseEntity<?> cancelPayment(@PathVariable String ticketId) {
		try {
			ParkingTicketDTO ticket = parkingTicketService.confirmPaymentFailed(ticketId);
			return ResponseEntity.ok(ticket);
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		} catch (Exception e) {
			return ResponseEntity.internalServerError()
					.body(Map.of("error", "Could not cancel payment: " + e.getMessage()));
		}
	}

	@PostMapping("/{ticketId}/confirm-payment")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<?> confirmPayment(@PathVariable String ticketId) {
		try {
			ParkingTicketDTO ticket = parkingTicketService.confirmPayment(ticketId);
			return ResponseEntity.ok(ticket);
		} catch (IllegalArgumentException e) {
			return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
		} catch (Exception e) {
			return ResponseEntity.internalServerError()
					.body(Map.of("error", "An error occurred during payment confirmation."));
		}
	}
}
