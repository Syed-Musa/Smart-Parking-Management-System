package com.smart_tech.smart_parking_system.service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.Set;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smart_tech.smart_parking_system.dto.FeeBreakdownDTO;
import com.smart_tech.smart_parking_system.dto.ParkingTicketDTO;
import com.smart_tech.smart_parking_system.dto.ParkingTicketEntryResponseDTO;
import com.smart_tech.smart_parking_system.entity.ParkingSlot;
import com.smart_tech.smart_parking_system.entity.ParkingTicket;
import com.smart_tech.smart_parking_system.entity.User;
import com.smart_tech.smart_parking_system.entity.Vehicle;
import com.smart_tech.smart_parking_system.repository.UserRepository;
import com.smart_tech.smart_parking_system.enums.PaymentStatus;
import com.smart_tech.smart_parking_system.enums.SlotStatus;
import com.smart_tech.smart_parking_system.enums.TicketStatus;
import com.smart_tech.smart_parking_system.enums.VehicleType;
import com.smart_tech.smart_parking_system.repository.ParkingSlotRepository;
import com.smart_tech.smart_parking_system.repository.ParkingTicketRepository;
import com.smart_tech.smart_parking_system.repository.VehicleRepository;
import com.smart_tech.smart_parking_system.service.ParkingFeeCalculator.FeeResult;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ParkingTicketService {

	private static final Set<TicketStatus> OPEN_SESSION_STATUSES = Set.of(
			TicketStatus.ACTIVE,
			TicketStatus.PAYMENT_PENDING);

	private final ParkingTicketRepository parkingTicketRepository;
	private final ParkingSlotRepository parkingSlotRepository;
	private final VehicleRepository vehicleRepository;
	private final UserRepository userRepository;
	private final ParkingFeeCalculator parkingFeeCalculator;

	@Transactional
	public ParkingTicketEntryResponseDTO createEntry(String vehicleNumber, boolean isAdmin) {
		String normalizedVehicle = normalizeVehicleNumber(vehicleNumber);

		parkingTicketRepository
				.findFirstByVehicleNumberAndStatusIn(normalizedVehicle, OPEN_SESSION_STATUSES)
				.ifPresent(t -> {
					throw new IllegalArgumentException(
							"Vehicle already has an open parking session (ticket " + t.getId() + ")");
				});

		VehicleType vehicleType = vehicleRepository.findByVehicleNumber(normalizedVehicle)
				.map(Vehicle::getVehicleType)
				.orElse(VehicleType.CAR);

		ParkingSlot slot = parkingSlotRepository
				.findFirstByStatusAndSlotType(SlotStatus.AVAILABLE, vehicleType)
				.or(() -> parkingSlotRepository.findFirstByStatusOrderBySlotNumberAsc(SlotStatus.AVAILABLE))
				.orElseThrow(() -> new IllegalArgumentException(
						"No available parking slots. Register bays or process exits first."));

		slot.setStatus(SlotStatus.OCCUPIED);
		parkingSlotRepository.save(slot);

		ParkingTicket ticket = new ParkingTicket();
		ticket.setId("PK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
		ticket.setVehicleNumber(normalizedVehicle);
		ticket.setSlotNumber(slot.getSlotNumber());
		ticket.setSlotId(slot.getId());
		ticket.setVehicleType(vehicleType);
		ticket.setEntryTime(LocalDateTime.now());
		ticket.setStatus(TicketStatus.ACTIVE);
		ticket.setPaymentStatus(PaymentStatus.PENDING);

		// Calculate estimated fee (e.g. for 60 minutes)
		FeeResult feeResult = parkingFeeCalculator.calculate(vehicleType, 60);
		ticket.setAmount(feeResult.getAmount());

		ParkingTicket saved = parkingTicketRepository.save(ticket);

		if (isAdmin) {
			// Admin gets QR immediately, no payment order needed
			return ParkingTicketEntryResponseDTO.builder()
					.ticket(toDto(saved))
					.qrData(saved.getId())
					.build();
		} else {
			// Regular user must pay first, return mock payment order details
			Map<String, Object> paymentOrder = Map.of(
					"orderId", "order_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
					"amount", saved.getAmount(),
					"currency", "INR",
					"status", "created",
					"ticketId", saved.getId()
			);

			return ParkingTicketEntryResponseDTO.builder()
					.ticket(toDto(saved))
					.qrData(null)
					.paymentOrder(paymentOrder)
					.build();
		}
	}

	@Transactional
	public ParkingTicketEntryResponseDTO confirmPaymentSuccess(String ticketId) {
		String normalizedId = normalizeTicketId(ticketId);
		ParkingTicket ticket = parkingTicketRepository.findById(normalizedId)
				.orElseThrow(() -> new IllegalArgumentException("Invalid ticket: not found"));

		ticket.setPaymentStatus(PaymentStatus.PAID);
		ParkingTicket saved = parkingTicketRepository.save(ticket);

		return ParkingTicketEntryResponseDTO.builder()
				.ticket(toDto(saved))
				.qrData(saved.getId())
				.build();
	}

	@Transactional
	public ParkingTicket createPendingTicket(String vehicleNumber, String razorpayOrderId) {
		String normalizedVehicle = normalizeVehicleNumber(vehicleNumber);

		parkingTicketRepository
				.findFirstByVehicleNumberAndStatusIn(normalizedVehicle, OPEN_SESSION_STATUSES)
				.ifPresent(t -> {
					throw new IllegalArgumentException(
							"Vehicle already has an open parking session (ticket " + t.getId() + ")");
				});

		VehicleType vehicleType = vehicleRepository.findByVehicleNumber(normalizedVehicle)
				.map(Vehicle::getVehicleType)
				.orElse(VehicleType.CAR);

		ParkingSlot slot = parkingSlotRepository
				.findFirstByStatusAndSlotType(SlotStatus.AVAILABLE, vehicleType)
				.or(() -> parkingSlotRepository.findFirstByStatusOrderBySlotNumberAsc(SlotStatus.AVAILABLE))
				.orElseThrow(() -> new IllegalArgumentException(
						"No available parking slots. Register bays or process exits first."));

		slot.setStatus(SlotStatus.OCCUPIED);
		parkingSlotRepository.save(slot);

		ParkingTicket ticket = new ParkingTicket();
		ticket.setId("PK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
		ticket.setVehicleNumber(normalizedVehicle);
		ticket.setSlotNumber(slot.getSlotNumber());
		ticket.setSlotId(slot.getId());
		ticket.setVehicleType(vehicleType);
		ticket.setEntryTime(LocalDateTime.now());
		ticket.setStatus(TicketStatus.ACTIVE);
		ticket.setPaymentStatus(PaymentStatus.PENDING);
		ticket.setRazorpayOrderId(razorpayOrderId);

		// Calculate estimated fee (e.g. for 60 minutes)
		FeeResult feeResult = parkingFeeCalculator.calculate(vehicleType, 60);
		ticket.setAmount(feeResult.getAmount());

		return parkingTicketRepository.save(ticket);
	}

	@Transactional
	public ParkingTicketDTO markPaidAndGenerateQR(String ticketId, String paymentId) {
		String normalizedId = normalizeTicketId(ticketId);
		ParkingTicket ticket = parkingTicketRepository.findById(normalizedId)
				.orElseThrow(() -> new IllegalArgumentException("Invalid ticket: not found"));

		ticket.setPaymentStatus(PaymentStatus.PAID);
		ticket.setRazorpayPaymentId(paymentId);
		ParkingTicket saved = parkingTicketRepository.save(ticket);

		ParkingTicketDTO dto = toDto(saved);
		try {
			String qrBase64 = generateQrCodeBase64(saved.getId(), 250, 250);
			dto.setQrCode(qrBase64);
		} catch (Exception e) {
			throw new RuntimeException("Failed to generate QR code: " + e.getMessage(), e);
		}

		return dto;
	}

	private String generateQrCodeBase64(String text, int width, int height) throws Exception {
		QRCodeWriter qrCodeWriter = new QRCodeWriter();
		BitMatrix bitMatrix = qrCodeWriter.encode(text, BarcodeFormat.QR_CODE, width, height);

		ByteArrayOutputStream pngOutputStream = new ByteArrayOutputStream();
		MatrixToImageWriter.writeToStream(bitMatrix, "PNG", pngOutputStream);
		byte[] pngData = pngOutputStream.toByteArray();
		return Base64.getEncoder().encodeToString(pngData);
	}

	@Transactional
	public ParkingTicketDTO confirmPaymentFailed(String ticketId) {
		String normalizedId = normalizeTicketId(ticketId);
		ParkingTicket ticket = parkingTicketRepository.findById(normalizedId)
				.orElseThrow(() -> new IllegalArgumentException("Invalid ticket: not found"));

		ticket.setPaymentStatus(PaymentStatus.FAILED);
		releaseSlot(ticket);
		ParkingTicket saved = parkingTicketRepository.save(ticket);
		return toDto(saved);
	}

	/**
	 * QR exit scan: record exit time, calculate fee, await payment. Bay stays occupied.
	 */
	@Transactional
	public ParkingTicketDTO validateExit(String ticketId) {
		ParkingTicket ticket = loadTicketForExit(ticketId);

		if (ticket.getStatus() == TicketStatus.PAYMENT_PENDING) {
			return toDto(ticket);
		}

		if (ticket.getStatus() == TicketStatus.COMPLETED) {
			throw new IllegalArgumentException("Ticket session is already completed");
		}

		LocalDateTime exitTime = LocalDateTime.now();
		long minutes = Duration.between(ticket.getEntryTime(), exitTime).toMinutes();

		VehicleType vehicleType = ticket.getVehicleType() != null ? ticket.getVehicleType() : VehicleType.CAR;
		FeeResult fee = parkingFeeCalculator.calculate(vehicleType, minutes);

		ticket.setExitTime(exitTime);
		ticket.setDurationMinutes(fee.getDurationMinutes());
		ticket.setAmount(fee.getAmount());
		ticket.setStatus(TicketStatus.PAYMENT_PENDING);
		ticket.setPaymentStatus(PaymentStatus.PENDING);

		ParkingTicket saved = parkingTicketRepository.save(ticket);
		return toDto(saved, fee.getBreakdown());
	}

	/**
	 * Confirm payment: complete session and release parking bay.
	 */
	@Transactional
	public ParkingTicketDTO confirmPayment(String ticketId) {
		String normalizedId = normalizeTicketId(ticketId);

		ParkingTicket ticket = parkingTicketRepository.findById(normalizedId)
				.orElseThrow(() -> new IllegalArgumentException("Invalid ticket: not found"));

		if (ticket.getStatus() == TicketStatus.COMPLETED) {
			return toDto(ticket);
		}

		if (ticket.getStatus() == TicketStatus.ACTIVE) {
			ticket.setPaymentStatus(PaymentStatus.PAID);
		} else if (ticket.getStatus() == TicketStatus.PAYMENT_PENDING) {
			ticket.setStatus(TicketStatus.COMPLETED);
			ticket.setPaymentStatus(PaymentStatus.PAID);
			releaseSlot(ticket);
		} else {
			throw new IllegalArgumentException("Ticket is in an invalid state for payment confirmation");
		}

		ParkingTicket saved = parkingTicketRepository.save(ticket);
		return toDto(saved);
	}

	@Transactional(readOnly = true)
	public List<ParkingTicketDTO> getAllTickets() {
		return parkingTicketRepository.findAll().stream()
				.map(this::toDto)
				.toList();
	}

	@Transactional(readOnly = true)
	public List<ParkingTicketDTO> getMyTickets() {
		User user = getAuthenticatedUser();
		List<String> vehicleNumbers = vehicleRepository.findByUserIdOrderByRegisteredAtDesc(user.getId())
				.stream()
				.map(Vehicle::getVehicleNumber)
				.toList();
		if (vehicleNumbers.isEmpty()) {
			return List.of();
		}
		return parkingTicketRepository.findByVehicleNumberInOrderByEntryTimeDesc(vehicleNumbers).stream()
				.map(this::toDto)
				.toList();
	}

	public void assertVehicleOwnedByCurrentUser(String vehicleNumber) {
		String normalized = normalizeVehicleNumber(vehicleNumber);
		Vehicle vehicle = vehicleRepository.findByVehicleNumber(normalized)
				.orElseThrow(() -> new IllegalArgumentException(
						"Register this vehicle under My Vehicles before booking"));
		User user = getAuthenticatedUser();
		if (vehicle.getUser() == null || !vehicle.getUser().getId().equals(user.getId())) {
			throw new IllegalArgumentException("This vehicle is not registered to your account");
		}
	}

	private ParkingTicket loadTicketForExit(String ticketId) {
		String normalizedId = normalizeTicketId(ticketId);
		return parkingTicketRepository.findById(normalizedId)
				.orElseThrow(() -> new IllegalArgumentException("Invalid ticket: not found"));
	}

	private void releaseSlot(ParkingTicket ticket) {
		if (ticket.getSlotId() != null) {
			parkingSlotRepository.findById(ticket.getSlotId()).ifPresent(slot -> {
				slot.setStatus(SlotStatus.AVAILABLE);
				parkingSlotRepository.save(slot);
			});
			return;
		}
		if (ticket.getSlotNumber() != null) {
			parkingSlotRepository.findBySlotNumber(ticket.getSlotNumber()).ifPresent(slot -> {
				slot.setStatus(SlotStatus.AVAILABLE);
				parkingSlotRepository.save(slot);
			});
		}
	}

	private ParkingTicketDTO toDto(ParkingTicket ticket) {
		FeeBreakdownDTO breakdown = null;
		if (ticket.getDurationMinutes() != null && ticket.getVehicleType() != null) {
			breakdown = parkingFeeCalculator
					.calculate(ticket.getVehicleType(), ticket.getDurationMinutes())
					.getBreakdown();
		}
		return toDto(ticket, breakdown);
	}

	private ParkingTicketDTO toDto(ParkingTicket ticket, FeeBreakdownDTO breakdown) {
		return ParkingTicketDTO.builder()
				.ticketId(ticket.getId())
				.vehicleNumber(ticket.getVehicleNumber())
				.slotNumber(ticket.getSlotNumber())
				.entryTime(ticket.getEntryTime())
				.exitTime(ticket.getExitTime())
				.status(ticket.getStatus())
				.vehicleType(ticket.getVehicleType())
				.durationMinutes(ticket.getDurationMinutes())
				.amount(ticket.getAmount())
				.paymentStatus(ticket.getPaymentStatus())
				.razorpayOrderId(ticket.getRazorpayOrderId())
				.razorpayPaymentId(ticket.getRazorpayPaymentId())
				.feeBreakdown(breakdown)
				.build();
	}

	private String normalizeVehicleNumber(String vehicleNumber) {
		if (vehicleNumber == null || vehicleNumber.isBlank()) {
			throw new IllegalArgumentException("Vehicle number is required");
		}
		return vehicleNumber.trim().toUpperCase().replaceAll("\\s+", "");
	}

	private User getAuthenticatedUser() {
		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
		String email = authentication.getName();
		return userRepository.findByEmail(email)
				.orElseThrow(() -> new IllegalArgumentException("Authentication required"));
	}

	private String normalizeTicketId(String ticketId) {
		if (ticketId == null || ticketId.isBlank()) {
			throw new IllegalArgumentException("Ticket ID is required");
		}
		String normalized = ticketId.trim().toUpperCase();
		if (normalized.contains("PK-")) {
			int idx = normalized.indexOf("PK-");
			normalized = normalized.substring(idx);
			int end = normalized.indexOf(" ");
			if (end > 0) {
				normalized = normalized.substring(0, end);
			}
		}
		return normalized;
	}
}
