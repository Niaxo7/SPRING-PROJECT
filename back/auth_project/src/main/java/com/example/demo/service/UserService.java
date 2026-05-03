package com.example.demo.service;

import com.example.demo.annotation.Auditable;
import com.example.demo.model.*;
import com.example.demo.model.dto.request.LoginRequest;
import com.example.demo.model.dto.request.SignUpRequest;
import com.example.demo.model.dto.request.UpdateProfileRequest;
import com.example.demo.model.dto.response.UserProfileResponse;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtUtil;
import com.example.demo.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class UserService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtils;
    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder encoder;

    @Auditable(action = AuditAction.LOGIN)
    public String login(LoginRequest login) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(login.userEmail(), login.password())
        );
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        return jwtUtils.generateToken(userDetails.getUsername());
    }

    @Auditable(action = AuditAction.SIGNUP)
    @Transactional
    public String saveUser(SignUpRequest req) {
        if (userRepository.existsByUserEmail(req.userEmail())) {
            return "Error: Email is already taken!";
        }
        Utilisateur user = buildUserFromRequest(req);
        userRepository.save(user);
        return "User registered successfully!";
    }

    public UserProfileResponse getProfile(Long userId) {
        Utilisateur user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return UserProfileResponse.from(user);
    }

    @Auditable(action = AuditAction.PROFILE_UPDATE)
    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest req) {
        Utilisateur user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (req.firstName() != null) user.setName(req.firstName());
        if (req.lastName() != null) user.setSurname(req.lastName());
        if (req.telephone() != null) user.setTelephone(req.telephone());

        if (user instanceof Etudiant e) {
            if (req.filiere() != null) e.setFiliere(req.filiere());
            if (req.niveau() != null) e.setNiveau(req.niveau());
        } else if (user instanceof Enseignant e) {
            if (req.departement() != null) e.setDepartement(req.departement());
        } else if (user instanceof Technicien t) {
            if (req.specialite() != null) t.setSpecialite(req.specialite());
        } else if (user instanceof PersonnelAdministratif p) {
            if (req.service() != null) p.setService(req.service());
            if (req.direction() != null) p.setDirection(req.direction());
        }

        return UserProfileResponse.from(userRepository.save(user));
    }

    public void save(Utilisateur user) {
        userRepository.save(user);
    }

    private Utilisateur buildUserFromRequest(SignUpRequest req) {
        String encoded = encoder.encode(req.password());
        Utilisateur user = switch (req.role()) {
            case Etudiant -> {
                Etudiant e = new Etudiant();
                e.setFiliere(req.filiere());
                e.setNiveau(req.niveau());
                yield e;
            }
            case Enseignant -> {
                Enseignant e = new Enseignant();
                e.setDepartement(req.departement());
                yield e;
            }
            case Technicien -> {
                Technicien t = new Technicien();
                t.setSpecialite(req.specialite());
                yield t;
            }
            case ResponsableTechnique -> new ResponsableTechnique();
            case AdminiSysteme -> new AdminiSysteme();
            case PersonnelAdministratif -> {
                PersonnelAdministratif p = new PersonnelAdministratif();
                p.setService(req.service());
                p.setDirection(req.direction());
                yield p;
            }
        };

        user.setName(req.firstName());
        user.setSurname(req.lastName());
        user.setUserEmail(req.userEmail());
        user.setPassword(encoded);
        user.setTelephone(req.telephone());
        user.setRole(req.role());
        return user;
    }
}
