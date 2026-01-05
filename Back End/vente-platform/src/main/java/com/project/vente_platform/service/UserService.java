package com.project.vente_platform.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.project.vente_platform.model.Role;
import com.project.vente_platform.model.User;
import com.project.vente_platform.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    
    public User createUser(User user) {
        Optional<User> existing = userRepository.findByEmailContainingIgnoreCase(user.getEmail());
        if (existing.isPresent()) {
            throw new IllegalArgumentException("User with this email already exists");
        }
        user.setPasswordHash(passwordEncoder.encode(user.getPasswordHash()));
        return userRepository.save(user);
    }

    public User updateUser(Long id, User user) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        existing.setFullName(user.getFullName());
        existing.setEmail(user.getEmail());
        existing.setRole(user.getRole());
        existing.setEnabled(user.isEnabled());

        
        if (user.getPasswordHash() != null && !user.getPasswordHash().isEmpty()) {
            existing.setPasswordHash(user.getPasswordHash());
        }

        return userRepository.save(existing);
    }


    public void deleteUser(Long id) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        userRepository.delete(existing);
    }
    
    public void deleteUsers(List<Long> ids) {
        List<User> users = userRepository.findAllById(ids);
        userRepository.deleteAll(users);
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmailContainingIgnoreCase(
        			email == null ? "" : email.trim()
        		);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    
    public List<User> findUsersByName(String name) {
        return userRepository.findByFullNameContainingIgnoreCase(
                name == null ? "" : name.trim()
        );
    }

    public List<User> findUsersByRole(Role role) {
        return userRepository.findByRole(role);
    }

    
    public User enableUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setEnabled(true);
        return userRepository.save(user);
    }

    public User disableUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setEnabled(false);
        return userRepository.save(user);
    }

    
    public long countUsers() {
        return userRepository.count();
    }
}
