package com.patientmanagement;
import com.patientmanagement.model.Role;
import com.patientmanagement.model.User;
import com.patientmanagement.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;


import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@SpringBootApplication
public class PatientmanagementApplication {
    public static void main(String[] args) {
        SpringApplication.run(PatientmanagementApplication.class, args);
    }

    @Bean
    CommandLineRunner init(UserRepository userRepository, BCryptPasswordEncoder encoder) {
        return args -> {
            if(userRepository.findByUsername("admin").isEmpty()){
                User admin = new User();
                admin.setUsername("admin");
                admin.setPassword(encoder.encode("admin123"));
                admin.setRole(Role.ADMIN);
                userRepository.save(admin);
            }
            if(userRepository.findByUsername("user").isEmpty()){
                User u = new User();
                u.setUsername("user");
                u.setPassword(encoder.encode("user123"));
                u.setRole(Role.USER);
                userRepository.save(u);
            }
        };
    }
}
