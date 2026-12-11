package com.example.SkillMatch_AI.service;

import com.example.SkillMatch_AI.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailNotificationService {
    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${app.email.enabled:false}")
    private boolean enabled;

    @Value("${app.email.from:no-reply@skillmatch.local}")
    private String from;

    public void send(User recipient, String subject, String message) {
        if (!enabled || recipient.getEmail() == null || recipient.getEmail().isBlank()) return;
        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (sender == null) return;
        try {
            SimpleMailMessage email = new SimpleMailMessage();
            email.setFrom(from);
            email.setTo(recipient.getEmail());
            email.setSubject("SkillMatch AI | " + subject);
            email.setText(message + "\n\nOpen SkillMatch AI to view the latest update.");
            sender.send(email);
        } catch (RuntimeException ignored) {
            // Email delivery must never prevent a workflow or in-app notification.
        }
    }
}
