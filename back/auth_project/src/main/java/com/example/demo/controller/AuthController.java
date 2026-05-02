package com.example.demo.controller;

import com.example.demo.repository.UserRepository;
import com.example.demo.Security.JwtUtil;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.example.demo.model.dto.request.LoginRequest;
import com.example.demo.model.dto.request.SignUpRequest;
import com.example.demo.service.UserService;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/auth")
public class AuthController {
    
    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtils;
    private final UserService userService;

    @PostMapping("/signin")
    public String authenticateUser(@RequestBody LoginRequest user) {
        return userService.login(user);
    }
    
    @PostMapping("/signup")
    public String registerUser(@RequestBody SignUpRequest user) {
        return userService.saveUser(user);
    }
}