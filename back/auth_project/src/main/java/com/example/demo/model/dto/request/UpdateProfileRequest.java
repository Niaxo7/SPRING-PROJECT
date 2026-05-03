package com.example.demo.model.dto.request;

import jakarta.validation.constraints.Email;

public record UpdateProfileRequest(

        String firstName,
        String lastName,

        @Email
        String userEmail,

        String telephone,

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
