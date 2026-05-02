package com.example.demo.model.dto.request;

import com.example.demo.model.Role;

public record SignUpRequest(
    String userEmail,
    String password,
    String firstName,
    String lastName,
    Role role
) {
    
}
