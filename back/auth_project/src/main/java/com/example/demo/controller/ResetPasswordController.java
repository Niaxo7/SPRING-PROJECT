package com.example.demo.controller;

import com.example.demo.repository.UserRepository;
import com.example.demo.service.PasswordResetService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/auth")
public class ResetPasswordController {
    @Autowired
    UserRepository userRepository;
    @Autowired
    PasswordResetService passwordResetService;
    @PostMapping("/reset-password")
    public String resetPassword(@RequestBody String email) {
        if (!userRepository.existsByUserEmail(email)) {
            return "Error: Email not found!";
        }
        passwordResetService.createPasswordResetToken(email);
        return "password reset link sent to ";
    }
    

}