package com.example.demo.service;

import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;


import com.example.demo.model.PasswordResetToken;
import com.example.demo.repository.PasswordResetTokenRepository;

@Service
public class PasswordResetService {
    @Autowired
    private JavaMailSender mailSender;
    @Autowired
    private PasswordResetTokenRepository tokenRepository;
    public void createPasswordResetToken(String email) {

        // STEP 3: generate token
        String token = UUID.randomUUID().toString();

        PasswordResetToken resetToken =
                new PasswordResetToken(token, email);

        tokenRepository.save(resetToken);

        // STEP 4: send email
        String link = "http://localhost:4200/reset-password?token=" + token;
        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(email);
        message.setSubject("Reset Password");
        message.setText(link);
        message.setFrom("azguin2003@gmail.com");

        mailSender.send(message);
    }
}