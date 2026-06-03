package com.smart_tech.smart_parking_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smart_tech.smart_parking_system.dto.ParkingSlotDetailDTO;
import com.smart_tech.smart_parking_system.dto.ParkingSlotRequestDTO;
import com.smart_tech.smart_parking_system.dto.ParkingSlotResponseDTO;
import com.smart_tech.smart_parking_system.service.ParkingSlotService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping(value = "/parkingslot")
@RequiredArgsConstructor
public class ParkingSlotController {

	private final ParkingSlotService parkingSlotService;

	@GetMapping({ "", "/all" })
	@PreAuthorize("hasAnyRole('ADMIN', 'USER')")
	public ResponseEntity<List<ParkingSlotDetailDTO>> getAllSlots() {
		return ResponseEntity.ok(parkingSlotService.getAllSlotDetails());
	}

	@PostMapping("/register")
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<ParkingSlotResponseDTO> registerParkingSlot(
			@Valid @RequestBody ParkingSlotRequestDTO dto) {

		ParkingSlotResponseDTO response =
				parkingSlotService.registerParkingSlot(dto);

		return new ResponseEntity<>(response, HttpStatus.CREATED);
	}
}
