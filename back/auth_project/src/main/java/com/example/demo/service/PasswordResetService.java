package com.example.demo.service;

import com.example.demo.annotation.Auditable;
import com.example.demo.model.AuditAction;
import com.example.demo.model.PasswordResetToken;
import com.example.demo.model.Utilisateur;
import com.example.demo.repository.PasswordResetTokenRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@RequiredArgsConstructor
@Service
public class PasswordResetService {

    private final JavaMailSender mailSender;
    private final PasswordResetTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Auditable(action = AuditAction.PASSWORD_RESET_REQUEST)
    @Transactional
    public void createPasswordResetToken(String email) {
        tokenRepository.deleteByEmail(email);

        String token = UUID.randomUUID().toString();
        tokenRepository.save(new PasswordResetToken(token, email));

        String link = "http://localhost:4200/reset-password?token=" + token;
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("Réinitialisation de votre mot de passe");
        message.setText("Cliquez sur ce lien pour réinitialiser votre mot de passe (valable 15 minutes) :\n\n" + link);
        message.setFrom("azguin2003@gmail.com");
        mailSender.send(message);
    }

    @Auditable(action = AuditAction.PASSWORD_RESET_CONFIRM)
    @Transactional
    public String resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Token invalide ou inexistant."));

        if (resetToken.isExpired()) {
            tokenRepository.delete(resetToken);
            return "Error: Token expiré. Veuillez faire une nouvelle demande.";
        }

        Utilisateur user = userRepository.findByUserEmail(resetToken.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable."));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        tokenRepository.delete(resetToken);
        return "Mot de passe réinitialisé avec succès.";
    }
}
