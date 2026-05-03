package com.example.demo.service;

import com.example.demo.model.*;
import com.example.demo.model.dto.request.LoginRequest;
import com.example.demo.model.dto.request.SignUpRequest;
import com.example.demo.model.dto.request.UpdateProfileRequest;
import com.example.demo.model.dto.response.UserProfileResponse;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private JwtUtil jwtUtils;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private PasswordEncoder encoder;

    @InjectMocks private UserService userService;

    private SignUpRequest etudiantRequest;

    @BeforeEach
    void setUp() {
        etudiantRequest = new SignUpRequest(
                "ali@univ.dz", "password123", "Ali", "Benali",
                "0550000000", Role.Etudiant,
                "Informatique", "L3",
                null, null, null, null
        );
    }

    @Test
    void signup_newEtudiant_returnsSuccess() {
        when(userRepository.existsByUserEmail("ali@univ.dz")).thenReturn(false);
        when(encoder.encode("password123")).thenReturn("hashed");

        String result = userService.saveUser(etudiantRequest);

        assertThat(result).isEqualTo("User registered successfully!");
        verify(userRepository).save(any(Etudiant.class));
    }

    @Test
    void signup_duplicateEmail_returnsError() {
        when(userRepository.existsByUserEmail("ali@univ.dz")).thenReturn(true);

        String result = userService.saveUser(etudiantRequest);

        assertThat(result).startsWith("Error");
        verify(userRepository, never()).save(any());
    }

    @Test
    void signup_setsRoleSpecificFields() {
        when(userRepository.existsByUserEmail(any())).thenReturn(false);
        when(encoder.encode(any())).thenReturn("hashed");

        userService.saveUser(etudiantRequest);

        verify(userRepository).save(argThat(user -> {
            Etudiant e = (Etudiant) user;
            return "Informatique".equals(e.getFiliere()) && "L3".equals(e.getNiveau());
        }));
    }

    @Test
    void login_validCredentials_returnsJwt() {
        Authentication auth = mock(Authentication.class);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(auth);
        when(auth.getPrincipal()).thenReturn(
                org.springframework.security.core.userdetails.User
                        .withUsername("ali@univ.dz").password("hashed").roles("Etudiant").build()
        );
        when(jwtUtils.generateToken("ali@univ.dz")).thenReturn("jwt.token.here");

        String token = userService.login(new LoginRequest("ali@univ.dz", "password123"));

        assertThat(token).isEqualTo("jwt.token.here");
    }

    @Test
    void getProfile_existingUser_returnsProfile() {
        Etudiant e = new Etudiant();
        e.setUserEmail("ali@univ.dz");
        e.setName("Ali");
        e.setSurname("Benali");
        e.setRole(Role.Etudiant);
        e.setFiliere("Informatique");
        e.setNiveau("L3");

        when(userRepository.findById(1L)).thenReturn(Optional.of(e));

        UserProfileResponse profile = userService.getProfile(1L);

        assertThat(profile.userEmail()).isEqualTo("ali@univ.dz");
        assertThat(profile.filiere()).isEqualTo("Informatique");
        assertThat(profile.niveau()).isEqualTo("L3");
    }

    @Test
    void getProfile_unknownUser_throwsException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getProfile(99L))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("User not found");
    }

    @Test
    void updateProfile_updatesCommonFields() {
        Etudiant e = new Etudiant();
        e.setName("Old");
        e.setSurname("Name");
        e.setRole(Role.Etudiant);

        when(userRepository.findById(1L)).thenReturn(Optional.of(e));
        when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        UpdateProfileRequest req = new UpdateProfileRequest(
                "New", "Surname", null, "0660000000",
                "Maths", "M1", null, null, null, null
        );

        UserProfileResponse result = userService.updateProfile(1L, req);

        assertThat(result.firstName()).isEqualTo("New");
        assertThat(result.filiere()).isEqualTo("Maths");
    }
}
