package com.smart_tech.smart_parking_system.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParkingTicketEntryResponseDTO {

	private ParkingTicketDTO ticket;
	private String qrData;
	private Map<String, Object> paymentOrder;
}

