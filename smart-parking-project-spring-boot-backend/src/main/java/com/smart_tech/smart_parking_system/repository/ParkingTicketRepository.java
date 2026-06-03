package com.smart_tech.smart_parking_system.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smart_tech.smart_parking_system.entity.ParkingTicket;
import com.smart_tech.smart_parking_system.enums.TicketStatus;

@Repository
public interface ParkingTicketRepository extends JpaRepository<ParkingTicket, String> {

	List<ParkingTicket> findTop10ByOrderByEntryTimeDesc();

	Optional<ParkingTicket> findByVehicleNumberAndStatus(String vehicleNumber, TicketStatus status);

	Optional<ParkingTicket> findFirstByVehicleNumberAndStatusIn(
			String vehicleNumber, Collection<TicketStatus> statuses);

	List<ParkingTicket> findByVehicleNumberInOrderByEntryTimeDesc(Collection<String> vehicleNumbers);
}
