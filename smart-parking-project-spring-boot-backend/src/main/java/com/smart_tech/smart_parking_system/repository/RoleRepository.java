package com.smart_tech.smart_parking_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

import com.smart_tech.smart_parking_system.entity.Role;
import com.smart_tech.smart_parking_system.enums.RoleType;

public interface RoleRepository extends JpaRepository<Role, Long>{
	Optional<Role> findByName(RoleType name);

}
