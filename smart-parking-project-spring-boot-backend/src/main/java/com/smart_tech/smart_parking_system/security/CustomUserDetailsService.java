package com.smart_tech.smart_parking_system.security;

import java.util.List;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.smart_tech.smart_parking_system.entity.User;
import com.smart_tech.smart_parking_system.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

	private final UserRepository userRepository;
	
	@Override
	public UserDetails loadUserByUsername(String username)
	        throws UsernameNotFoundException {

	    User user = userRepository.findByEmail(username)
	            .orElseThrow(() ->
	                    new UsernameNotFoundException(
	                            "User not found with email: " + username
	                    )
	            );
	    
	    System.out.println("User found: " + user);

	    String authority = user.getRole().getName().name();
	    if (!authority.startsWith("ROLE_")) {
	        authority = "ROLE_" + authority;
	    }

	    return new org.springframework.security.core.userdetails.User(
	            user.getEmail(),
	            user.getPassword(),
	            List.of(new SimpleGrantedAuthority(authority))
	    );
	}

}
