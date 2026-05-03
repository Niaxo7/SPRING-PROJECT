package com.example.demo.model.dto.request;

import com.example.demo.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SignUpRequest(

        @NotBlank @Email
        String userEmail,

        @NotBlank @Size(min = 8, message = "Password must be at least 8 characters")
        String password,

        @NotBlank
        String firstName,

        @NotBlank
        String lastName,

        String telephone,

        @NotNull
        Role role,

        // Etudiant
        String filiere,
        String niveau,

        // Enseignant
        String departement,

        // Technicien
        String specialite,

        // PersonnelAdministratif
        String service,
        String direction
) {}
