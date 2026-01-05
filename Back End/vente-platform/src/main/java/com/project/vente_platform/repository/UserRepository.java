package com.project.vente_platform.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.project.vente_platform.model.User;
import com.project.vente_platform.model.Role;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    
    Optional<User> findByEmailContainingIgnoreCase(String email);

    
    List<User> findByFullNameContainingIgnoreCase(String name);

    
    List<User> findByRole(Role role);
}
