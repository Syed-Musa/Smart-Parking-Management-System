package com.smart_tech.smart_parking_system.security;

import java.security.Key;
import java.util.Date;

import org.springframework.stereotype.Component;

import com.smart_tech.smart_parking_system.entity.User;
import com.smart_tech.smart_parking_system.repository.UserRepository;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class JwtUtils {

	private final UserRepository userRepository;

	private final String SECRET =
			"mysecretkeymysecretkeymysecretkey";

	private final long EXPIRATION =
			1000 * 60 * 60;// 1 hour

	private Key getSignKey() {
		return Keys.hmacShaKeyFor(SECRET.getBytes());
	}

	public String generateToken(String email) {
		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new RuntimeException("User not found"));

		return generateToken(user);
	}

	public String generateToken(User user) {
		String roleClaim = user.getRole().getName().name();

		return Jwts.builder()
				.setSubject(user.getEmail())
				.claim("role", roleClaim)
				.setIssuedAt(new Date())
				.setExpiration(
						new Date(System.currentTimeMillis() + EXPIRATION))
				.signWith(getSignKey(), SignatureAlgorithm.HS256)
				.compact();
	}

	public String extractEmail(String token) {

		return Jwts.parserBuilder()
				.setSigningKey(getSignKey())
				.build()
				.parseClaimsJws(token)
				.getBody()
				.getSubject();
	}

	public boolean validateToken(String token) {

		try {

			Jwts.parserBuilder()
					.setSigningKey(getSignKey())
					.build()
					.parseClaimsJws(token);

			return true;

		} catch (Exception e) {
			return false;
		}
	}
}
