package com.example.SkillMatch_AI.service;

import com.example.SkillMatch_AI.controller.request.NotificationRequest;
import com.example.SkillMatch_AI.model.Notification;
import com.example.SkillMatch_AI.model.User;

import java.util.List;

public interface NotificationService {
    Notification create(NotificationRequest request);
    Notification createFor(User recipient, String title, String message);
    List<Notification> mine();
    Notification markRead(Long id);
    void markAllRead();
}
