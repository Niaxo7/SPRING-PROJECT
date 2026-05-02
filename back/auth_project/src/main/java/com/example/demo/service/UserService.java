package com.example.demo.service;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.core.Authentication;

import com.example.demo.model.Utilisateur;
import com.example.demo.model.dto.request.SignUpRequest;
import com.example.demo.repository.UserRepository;
import com.example.demo.Security.JwtUtil; 

import com.example.demo.model.dto.request.LoginRequest;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class UserService {
    
    UserRepository userRepository;
    JwtUtil jwtUtils;
    AuthenticationManager authenticationManager;
    PasswordEncoder encoder;
    public String login(LoginRequest login){
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        login.userEmail(),
                        login.password()
                )
        );
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        return jwtUtils.generateToken(userDetails.getUsername());
    }

    public String saveUser(SignUpRequest userRequest) {
        if (userRepository.existsByUserEmail(userRequest.userEmail())) {
            return "Error: Email is already taken!";
        }

        Utilisateur user = new Utilisateur();
        user.setName(userRequest.firstName());
        user.setSurname(userRequest.firstName());
        user.setUserEmail(userRequest.userEmail());
        user.setPassword(encoder.encode(userRequest.password()));
        user.setRole(userRequest.role());
        userRepository.save(user);

        return "User registered successfully!";    
    }

    public void save(Utilisateur user) {
        userRepository.save(user);
    }

}
