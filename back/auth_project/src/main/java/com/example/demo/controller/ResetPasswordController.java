package com.example.demo.controller;

import com.example.demo.repository.UserRepository;
import com.example.demo.service.PasswordResetService;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/auth")
public class ResetPasswordController {

    private final UserRepository userRepository;
    private final PasswordResetService passwordResetService;

    @PostMapping("/reset-password/request")
    public ResponseEntity<String> requestReset(@RequestBody String email) {
        if (!userRepository.existsByUserEmail(email)) {
            return ResponseEntity.badRequest().body("Error: Email not found.");
        }
        passwordResetService.createPasswordResetToken(email);
        return ResponseEntity.ok("Password reset link sent.");
    }

    @PostMapping("/reset-password/confirm")
    public ResponseEntity<String> confirmReset(
            @RequestParam String token,
            @RequestBody String newPassword) {
        String result = passwordResetService.resetPassword(token, newPassword);
        if (result.startsWith("Error")) {
            return ResponseEntity.badRequest().body(result);
        }
        return ResponseEntity.ok(result);
    }
}
