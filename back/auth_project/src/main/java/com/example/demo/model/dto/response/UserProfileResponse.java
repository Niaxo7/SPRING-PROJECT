package com.example.demo.model.dto.response;

import com.example.demo.model.*;
import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record UserProfileResponse(

        Long id,
        String firstName,
        String lastName,
        String userEmail,
        String telephone,
        String role,

        // Etudiant
        String filiere,
        String niveau,

        // Enseignant
        String departement,
        Boolean impactPedagogique,

        // Technicien
        String specialite,
        Boolean disponible,

        // ResponsableTechnique
        String zone,

        // AdminiSysteme
        Integer niveauAcces,

        // PersonnelAdministratif
        String service,
        String direction
) {
    public static UserProfileResponse from(Utilisateur user) {
        return new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getSurname(),
                user.getUserEmail(),
                user.getTelephone(),
                user.getRole().name(),
                user instanceof Etudiant e ? e.getFiliere() : null,
                user instanceof Etudiant e ? e.getNiveau() : null,
                user instanceof Enseignant e ? e.getDepartement() : null,
                user instanceof Enseignant e ? e.getImpactPedagogique() : null,
                user instanceof Technicien t ? t.getSpecialite() : null,
                user instanceof Technicien t ? t.getDisponible() : null,
                user instanceof ResponsableTechnique r ? r.getZone() : null,
                user instanceof AdminiSysteme a ? a.getNiveauAcces() : null,
                user instanceof PersonnelAdministratif p ? p.getService() : null,
                user instanceof PersonnelAdministratif p ? p.getDirection() : null
        );
    }
}
