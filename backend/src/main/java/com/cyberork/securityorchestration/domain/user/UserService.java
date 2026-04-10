package com.cyberork.securityorchestration.domain.user;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Optional<User> authenticate(String email, String password) {
        Optional<User> user = userRepository.findByEmailAndActiveTrue(email);
        if (user.isEmpty()) {
            return Optional.empty();
        }

        User currentUser = user.get();
        String storedPassword = currentUser.getPassword();

        if (passwordEncoder.matches(password, storedPassword)) {
            return Optional.of(currentUser);
        }

        // Gracefully upgrade legacy plaintext passwords after a successful login.
        if (storedPassword.equals(password)) {
            currentUser.setPassword(passwordEncoder.encode(password));
            userRepository.save(currentUser);
            return Optional.of(currentUser);
        }

        return Optional.empty();
    }

    public Optional<User> getUserById(String id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User createUser(String email, String password, String name, UserRole role) {
        User user = new User(email, passwordEncoder.encode(password), name, role);
        return userRepository.save(user);
    }

    public User updateUser(String id, UpdateUserRequest request) {
        Optional<User> userOptional = userRepository.findById(id);
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            
            if (request.getName() != null && !request.getName().isEmpty()) {
                user.setName(request.getName());
            }
            if (request.getPassword() != null && !request.getPassword().isEmpty()) {
                user.setPassword(passwordEncoder.encode(request.getPassword()));
            }
            if (request.getRole() != null && !request.getRole().isEmpty()) {
                user.setRole(UserRole.from(request.getRole()));
            }
            if (request.getActive() != null) {
                user.setActive(request.getActive());
            }
            
            return userRepository.save(user);
        }
        throw new IllegalArgumentException("User not found with id: " + id);
    }

    public void deleteUser(String id) {
        userRepository.deleteById(id);
    }

    public void initializeDefaultUsers() {
        // Check if users already exist
        if (userRepository.findByEmail("admin@cyberork.com").isEmpty()) {
            createUser("admin@cyberork.com", "admin123", "Admin User", UserRole.ADMIN);
            createUser("analyst@cyberork.com", "analyst123", "Security Analyst", UserRole.ANALYST);
            createUser("viewer@cyberork.com", "viewer123", "Audit Viewer", UserRole.VIEWER);
        }
    }
}
