package com.smart_tech.smart_parking_system.converter;

import com.smart_tech.smart_parking_system.enums.TicketStatus;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class TicketStatusConverter implements AttributeConverter<TicketStatus, String> {

	@Override
	public String convertToDatabaseColumn(TicketStatus status) {
		return status == null ? null : status.name();
	}

	@Override
	public TicketStatus convertToEntityAttribute(String dbValue) {
		if (dbValue == null) {
			return null;
		}
		if ("EXITED".equalsIgnoreCase(dbValue)) {
			return TicketStatus.COMPLETED;
		}
		return TicketStatus.valueOf(dbValue);
	}
}
