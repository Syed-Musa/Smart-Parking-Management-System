package com.smart_tech.smart_parking_system.service;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smart_tech.smart_parking_system.dto.ParkingSlotDetailDTO;
import com.smart_tech.smart_parking_system.dto.ParkingSlotRequestDTO;
import com.smart_tech.smart_parking_system.dto.ParkingSlotResponseDTO;
import com.smart_tech.smart_parking_system.entity.Booking;
import com.smart_tech.smart_parking_system.entity.ParkingSlot;
import com.smart_tech.smart_parking_system.enums.BookingStatus;
import com.smart_tech.smart_parking_system.enums.SlotStatus;
import com.smart_tech.smart_parking_system.map_struct.ParkingSlotMapper;
import com.smart_tech.smart_parking_system.repository.BookingRepository;
import com.smart_tech.smart_parking_system.repository.ParkingSlotRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ParkingSlotService {

	private final ParkingSlotRepository parkingSlotRepository;
	private final BookingRepository bookingRepository;
	private final ParkingSlotMapper parkingSlotMapper;

	public ParkingSlotResponseDTO registerParkingSlot(ParkingSlotRequestDTO dto) {

		if (parkingSlotRepository.existsBySlotNumber(dto.getSlotNumber())) {
			throw new RuntimeException("Parking slot already exists");
		}

		ParkingSlot slot = parkingSlotMapper.toParkingSlot(dto);
		slot.setStatus(SlotStatus.AVAILABLE);

		ParkingSlot savedSlot = parkingSlotRepository.saveAndFlush(slot);
		return parkingSlotMapper.toParkingSlotResponseDTO(savedSlot);
	}

	@Transactional(readOnly = true)
	public List<ParkingSlotDetailDTO> getAllSlotDetails() {
		return parkingSlotRepository.findAll().stream()
				.sorted(Comparator.comparing(ParkingSlot::getSlotNumber))
				.map(this::mapToDetail)
				.toList();
	}

	private ParkingSlotDetailDTO mapToDetail(ParkingSlot slot) {
		ParkingSlotDetailDTO.ParkingSlotDetailDTOBuilder builder = ParkingSlotDetailDTO.builder()
				.id(slot.getId())
				.slotNumber(slot.getSlotNumber())
				.status(slot.getStatus())
				.slotType(slot.getSlotType());

		if (slot.getStatus() == SlotStatus.OCCUPIED) {
			bookingRepository.findBySlotIdAndStatus(slot.getId(), BookingStatus.ACTIVE)
					.ifPresent(booking -> enrichFromBooking(builder, booking));
		}

		return builder.build();
	}

	private void enrichFromBooking(
			ParkingSlotDetailDTO.ParkingSlotDetailDTOBuilder builder,
			Booking booking) {
		builder.bookingId(booking.getId());
		builder.bookedSince(booking.getStartTime());
		if (booking.getVehicle() != null) {
			builder.vehicleNumber(booking.getVehicle().getVehicleNumber());
			if (booking.getVehicle().getVehicleType() != null) {
				builder.vehicleType(booking.getVehicle().getVehicleType().name());
			}
		}
	}
}
