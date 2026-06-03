package com.smart_tech.smart_parking_system.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.smart_tech.smart_parking_system.dto.LoginRequestDTO;
import com.smart_tech.smart_parking_system.entity.Role;
import com.smart_tech.smart_parking_system.entity.User;
import com.smart_tech.smart_parking_system.enums.RoleType;
import com.smart_tech.smart_parking_system.repository.RoleRepository;
import com.smart_tech.smart_parking_system.repository.UserRepository;
import com.smart_tech.smart_parking_system.security.JwtUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

	private final UserRepository userRepository;

	private final RoleRepository  roleRepository;
	
	private final PasswordEncoder passwordEncoder;
	
	private final JwtUtils jwtUtils;
	
	public User registerUserService(User user) {

		// Try to resolve role by id; if missing, fallback to ROLE_USER
		Role role = null;
		if (user.getRole() != null && user.getRole().getId() != null) {
			role = roleRepository.findById(user.getRole().getId()).orElse(null);
		}
		if (role == null) {
			role = roleRepository.findByName(RoleType.ROLE_USER)
				.orElseThrow(() -> new RuntimeException("Default role ROLE_USER not found"));
		}

		user.setRole(role);

		
		return userRepository.saveAndFlush(user);
	}
	
	public String login(LoginRequestDTO dto) {

	        User user = userRepository.findByEmail(dto.getEmail())
	                .orElseThrow(() -> new RuntimeException("User not found"));

	        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
	            throw new RuntimeException("Invalid password");
	        }

	        return jwtUtils.generateToken(user.getEmail());
	    }

}
