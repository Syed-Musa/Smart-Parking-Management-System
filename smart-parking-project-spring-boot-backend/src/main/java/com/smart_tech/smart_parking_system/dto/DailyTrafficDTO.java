package com.smart_tech.smart_parking_system.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DailyTrafficDTO {

	private String day;
	private long entries;
	private long exits;
}
