package com.example.demo.repository;

import com.example.demo.model.Utilisateur;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
@Repository
public interface UserRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByUserEmail(String userEmail);
    boolean existsByUserEmail(String userEmail);
}