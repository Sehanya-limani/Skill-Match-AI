package com.example.SkillMatch_AI.service.Impl;

import com.example.SkillMatch_AI.controller.request.NotificationRequest;
import com.example.SkillMatch_AI.model.Notification;
import com.example.SkillMatch_AI.repository.NotificationRepository;
import com.example.SkillMatch_AI.repository.UserRepository;
import com.example.SkillMatch_AI.service.CurrentUserService;
import com.example.SkillMatch_AI.service.NotificationService;
import com.example.SkillMatch_AI.service.EmailNotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;
    private final EmailNotificationService emailNotificationService;

    @Override
    @Transactional
    public Notification create(NotificationRequest request) {
        return createFor(userRepository.findById(request.getRecipientId()).orElseThrow(() -> new IllegalArgumentException("User not found")), request.getTitle(), request.getMessage());
    }

    @Override
    @Transactional
    public Notification createFor(com.example.SkillMatch_AI.model.User recipient, String title, String message) {
        Notification notification = new Notification();
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRecipient(recipient);
        Notification saved = notificationRepository.save(notification);
        emailNotificationService.send(recipient, title, message);
        return saved;
    }

    @Override
    public List<Notification> mine() {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(currentUserService.get().getId());
    }

    @Override
    @Transactional
    public Notification markRead(Long id) {
        Notification notification = notificationRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Notification not found"));
        var currentUser = currentUserService.get();
        if (!currentUser.getId().equals(notification.getRecipient().getId()) && !currentUserService.isAdmin()) {
            throw new org.springframework.security.access.AccessDeniedException("You cannot modify this notification");
        }
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllRead() {
        var unread = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(currentUserService.get().getId())
                .stream().filter(n -> !Boolean.TRUE.equals(n.getIsRead())).toList();
        unread.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(unread);
    }
}
