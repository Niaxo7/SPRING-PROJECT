package com.example.demo.controller;

import com.example.demo.model.Role;
import com.example.demo.model.dto.request.LoginRequest;
import com.example.demo.model.dto.request.SignUpRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerTest {

    @Autowired private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void signup_validEtudiant_returns200() throws Exception {
        SignUpRequest req = new SignUpRequest(
                "test.user@univ.dz", "password123", "Test", "User",
                "0550000000", Role.Etudiant,
                "Informatique", "L2",
                null, null, null, null
        );

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(content().string("User registered successfully!"));
    }

    @Test
    void signup_duplicateEmail_returns400() throws Exception {
        SignUpRequest req = new SignUpRequest(
                "duplicate@univ.dz", "password123", "Test", "User",
                null, Role.Etudiant, null, null, null, null, null, null
        );

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("Error")));
    }

    @Test
    void signin_nonExistentUser_returns401() throws Exception {
        LoginRequest req = new LoginRequest("nobody@univ.dz", "wrongpassword");

        mockMvc.perform(post("/api/auth/signin")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void signin_validUser_returnsJwtToken() throws Exception {
        SignUpRequest signup = new SignUpRequest(
                "signin.test@univ.dz", "password123", "Sign", "In",
                null, Role.Etudiant, "Info", "L1", null, null, null, null
        );
        mockMvc.perform(post("/api/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(signup)));

        LoginRequest login = new LoginRequest("signin.test@univ.dz", "password123");
        mockMvc.perform(post("/api/auth/signin")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.emptyString())));
    }

    @Test
    void signup_invalidEmail_returns400() throws Exception {
        SignUpRequest req = new SignUpRequest(
                "not-an-email", "password123", "Test", "User",
                null, Role.Etudiant, null, null, null, null, null, null
        );

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }
}
