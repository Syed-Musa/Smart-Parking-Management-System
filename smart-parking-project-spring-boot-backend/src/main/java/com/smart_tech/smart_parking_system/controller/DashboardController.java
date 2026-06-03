package com.smart_tech.smart_parking_system.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smart_tech.smart_parking_system.dto.DashboardStatsDTO;
import com.smart_tech.smart_parking_system.service.DashboardService;

import lombok.RequiredArgsConstructor;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class DashboardController {

	private final DashboardService dashboardService;

	@GetMapping
	@PreAuthorize("hasRole('ADMIN')")
	public ResponseEntity<DashboardStatsDTO> getDashboardStats() {
		return ResponseEntity.ok(dashboardService.getDashboardStats());
	}
}
