package com.smart_tech.smart_parking_system;

import com.smart_tech.smart_parking_system.entity.Role;
import com.smart_tech.smart_parking_system.enums.RoleType;
import com.smart_tech.smart_parking_system.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;

    @Override
    public void run(String... args) throws Exception {
        if (roleRepository.count() == 0) {
            // First role will get ID 1 (ROLE_ADMIN)
            Role adminRole = new Role();
            adminRole.setName(RoleType.ROLE_ADMIN);
            roleRepository.save(adminRole);

            // Second role will get ID 2 (ROLE_USER)
            Role userRole = new Role();
            userRole.setName(RoleType.ROLE_USER);
            roleRepository.save(userRole);

            System.out.println("DatabaseSeeder: Roles initialized successfully.");
        }
    }
}
