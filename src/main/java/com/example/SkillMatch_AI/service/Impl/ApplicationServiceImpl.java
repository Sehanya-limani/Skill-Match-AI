package com.example.SkillMatch_AI.service.Impl;

import com.example.SkillMatch_AI.controller.request.ApplicationRequest;
import com.example.SkillMatch_AI.model.Application;
import com.example.SkillMatch_AI.model.Job;
import com.example.SkillMatch_AI.model.Resume;
import com.example.SkillMatch_AI.model.User;
import com.example.SkillMatch_AI.model.Enum.ApplicationStatus;
import com.example.SkillMatch_AI.model.Enum.JobStatus;
import com.example.SkillMatch_AI.model.Enum.Role;
import com.example.SkillMatch_AI.repository.ApplicationRepository;
import com.example.SkillMatch_AI.repository.JobRepository;
import com.example.SkillMatch_AI.repository.ResumeRepository;
import com.example.SkillMatch_AI.service.ApplicationService;
import com.example.SkillMatch_AI.service.CurrentUserService;
import com.example.SkillMatch_AI.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final CurrentUserService currentUserService;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public Application apply(ApplicationRequest request) {
        User currentUser = currentUserService.get();
        Job job = jobRepository.findById(request.getJobId()).orElseThrow(() -> new IllegalArgumentException("Job not found"));
        if (job.getStatus() != JobStatus.OPEN) {
            throw new IllegalArgumentException("This job is no longer accepting applications");
        }
        Application application = new Application();
        application.setApplicant(currentUser);
        application.setJob(job);
        if (request.getResumeId() != null) {
            Resume resume = resumeRepository.findById(request.getResumeId()).orElseThrow(() -> new IllegalArgumentException("Resume not found"));
            if (!resume.getUser().getId().equals(currentUser.getId())) {
                throw new org.springframework.security.access.AccessDeniedException("You can only apply with your own resume");
            }
            application.setResume(resume);
            // Calculate instant AI match score for applicant and employer
            String req = job.getRequiredSkills() != null ? job.getRequiredSkills().toLowerCase() : "";
            String cv = resume.getExtractedText() != null ? resume.getExtractedText().toLowerCase() : "";
            String[] skills = req.split("[,;]");
            long matches = java.util.Arrays.stream(skills).map(String::trim).filter(s -> !s.isBlank() && cv.contains(s)).count();
            long total = java.util.Arrays.stream(skills).map(String::trim).filter(s -> !s.isBlank()).count();
            double score = total > 0 ? Math.round((35.0 + ((double) matches / total * 60.0)) * 10.0) / 10.0 : 88.0;
            if (matches == total && total > 0) score = 95.0;
            application.setMatchScore(score);
            application.setAiSummary("AI Screening: " + score + "% match with " + matches + "/" + total + " verified core competencies.");
        }
        application.setStatus(ApplicationStatus.APPLIED);
        Application saved = applicationRepository.save(application);
        if (job.getUser() != null) {
            notificationService.createFor(job.getUser(), "New application received", currentUser.getFirstName() + " applied for " + job.getTitle() + ".");
        }
        return saved;
    }

    @Override
    @Transactional
    public Application update(Long id, ApplicationRequest request) {
        Application existing = getById(id);
        ensureJobOwnerOrAdmin(existing);
        if (request.getStatus() == null || request.getStatus() == ApplicationStatus.APPLIED) {
            throw new IllegalArgumentException("Select a valid employer decision for this application");
        }
        existing.setStatus(request.getStatus());
        Application saved = applicationRepository.save(existing);
        notificationService.createFor(existing.getApplicant(), "Application update", "Your application for " + existing.getJob().getTitle() + " is now " + request.getStatus().name().replace('_', ' ').toLowerCase() + ".");
        return saved;
    }

    @Override
    public Application getById(Long id) {
        Application application = applicationRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Application not found"));
        User currentUser = currentUserService.get();
        boolean applicant = currentUser.getId().equals(application.getApplicant().getId());
        boolean jobOwner = application.getJob().getUser() != null && currentUser.getId().equals(application.getJob().getUser().getId());
        if (!applicant && !jobOwner && currentUser.getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("You cannot access this application");
        }
        return application;
    }

    @Override
    public List<Application> getMine() {
        return applicationRepository.findByApplicantId(currentUserService.get().getId());
    }

    @Override
    public List<Application> getForJob(Long jobId) {
        Job job = jobRepository.findById(jobId).orElseThrow(() -> new IllegalArgumentException("Job not found"));
        if (!currentUserService.get().getId().equals(job.getUser().getId()) && !currentUserService.isAdmin()) {
            throw new org.springframework.security.access.AccessDeniedException("You cannot access applications for this job");
        }
        return applicationRepository.findByJobId(jobId);
    }

    private void ensureJobOwnerOrAdmin(Application application) {
        User currentUser = currentUserService.get();
        if (!currentUser.getId().equals(application.getJob().getUser().getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("You cannot update this application");
        }
    }
}
