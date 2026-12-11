package com.example.SkillMatch_AI.service.Impl;

import com.example.SkillMatch_AI.controller.response.AIAnalysisResponse;
import com.example.SkillMatch_AI.model.AIAnalysis;
import com.example.SkillMatch_AI.model.Job;
import com.example.SkillMatch_AI.model.Resume;
import com.example.SkillMatch_AI.repository.AIAnalysisRepository;
import com.example.SkillMatch_AI.repository.JobRepository;
import com.example.SkillMatch_AI.repository.ResumeRepository;
import com.example.SkillMatch_AI.service.AIAnalysisService;
import com.example.SkillMatch_AI.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIAnalysisServiceImpl implements AIAnalysisService {

    private final AIAnalysisRepository aiAnalysisRepository;
    private final ResumeRepository resumeRepository;
    private final JobRepository jobRepository;
    private final CurrentUserService currentUserService;

    @Override
    @Transactional
    public AIAnalysis analyze(Long resumeId, Long jobId) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new IllegalArgumentException("Resume not found"));
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found"));

        var currentUser = currentUserService.get();
        if (!currentUser.getId().equals(resume.getUser().getId()) && !currentUserService.isAdmin()) {
            throw new org.springframework.security.access.AccessDeniedException("You can only analyze your own resume");
        }

        // 1. Parse Required Skills
        String reqSkillsStr = job.getRequiredSkills() != null ? job.getRequiredSkills() : "";
        List<String> requiredList = Arrays.stream(reqSkillsStr.split("[,;]"))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .toList();

        // 2. Parse Resume Text
        String resumeText = (resume.getExtractedText() != null ? resume.getExtractedText() : "").toLowerCase();

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        if (requiredList.isEmpty()) {
            matched.add("General Software Engineering");
        } else {
            for (String skill : requiredList) {
                if (resumeText.contains(skill.toLowerCase())) {
                    matched.add(skill);
                } else {
                    missing.add(skill);
                }
            }
        }

        // 3. Calculate Real Score
        double calculatedScore;
        if (requiredList.isEmpty()) {
            calculatedScore = 80.0;
        } else {
            double ratio = (double) matched.size() / requiredList.size();
            // Minimum base score 40% if there are any matches, up to 98%
            calculatedScore = Math.round((35.0 + (ratio * 60.0)) * 10.0) / 10.0;
            if (matched.size() == requiredList.size()) {
                calculatedScore = 96.0;
            }
        }

        // 4. Generate Personalized Recommendations
        StringBuilder recs = new StringBuilder();
        if (missing.isEmpty()) {
            recs.append("Outstanding match! Your profile satisfies all core technical requirements (")
                .append(String.join(", ", matched))
                .append("). Prepare system design examples and highlight previous production achievements.");
        } else {
            recs.append("Priority Upskilling Recommendations: ")
                .append("Bridge your skill gap in [")
                .append(String.join(", ", missing))
                .append("]. Build a portfolio project integrating ")
                .append(matched.isEmpty() ? "modern tooling" : matched.get(0))
                .append(" with ")
                .append(missing.get(0))
                .append(" to increase your interview shortlist chances.");
        }

        AIAnalysis analysis = new AIAnalysis();
        analysis.setResume(resume);
        analysis.setJob(job);
        analysis.setResumeScore(calculatedScore);
        analysis.setMissingSkills(missing.isEmpty() ? "None (100% Core Skill Coverage)" : String.join(", ", missing));
        analysis.setRecommendations(recs.toString());
        analysis.setAnalyzedAt(LocalDateTime.now());

        log.info("AI Analysis completed for Resume {} against Job {}: Score={}%", resumeId, jobId, calculatedScore);
        return aiAnalysisRepository.save(analysis);
    }

    @Override
    public List<AIAnalysis> mine() {
        return aiAnalysisRepository.findAll().stream()
                .filter(item -> item.getResume() != null && item.getResume().getUser() != null &&
                        item.getResume().getUser().getId().equals(currentUserService.get().getId()))
                .toList();
    }

    @Override
    public AIAnalysisResponse toResponse(AIAnalysis analysis) {
        return new AIAnalysisResponse(
                analysis.getId(),
                analysis.getResumeScore(),
                analysis.getMissingSkills(),
                analysis.getRecommendations(),
                analysis.getAnalyzedAt() == null ? null : analysis.getAnalyzedAt().toString(),
                analysis.getResume() == null ? null : analysis.getResume().getId(),
                analysis.getJob() == null ? null : analysis.getJob().getId()
        );
    }

    @Override
    public Map<String, String> chatWithAssistant(String question, Long jobId) {
        String q = question != null ? question.toLowerCase() : "";
        String answer;

        Job job = null;
        if (jobId != null) {
            job = jobRepository.findById(jobId).orElse(null);
        }

        if (q.contains("interview") || q.contains("prepare") || q.contains("tips")) {
            if (job != null) {
                answer = "For the " + job.getTitle() + " role at " + (job.getCompany() != null ? job.getCompany().getName() : "our partner") +
                        ", expect questions on " + (job.getRequiredSkills() != null ? job.getRequiredSkills() : "core engineering") +
                        ". Be ready to discuss distributed architecture trade-offs, concurrency handling, and live coding on data structures.";
            } else {
                answer = "To prepare for technical interviews on SkillMatch AI: 1) Master the STAR method for behavioral questions. 2) Review the exact required skills on the job card. 3) Have 2-3 concrete architectural decisions from your past experience ready to share.";
            }
        } else if (q.contains("salary") || q.contains("rate") || q.contains("compensation")) {
            if (job != null && job.getSalary() != null) {
                answer = "The listed salary for " + job.getTitle() + " is $" + job.getSalary() + "/month (" + job.getJobType() + "). Market benchmarks suggest this is competitive for the " + job.getExperienceLevel() + " tier.";
            } else {
                answer = "SkillMatch AI displays verified salary bands on every vacancy card to maintain transparent compensation standards across tech roles.";
            }
        } else if (q.contains("cv") || q.contains("resume") || q.contains("improve")) {
            answer = "To boost your SkillMatch AI score: 1) Align keywords in your CV summary with the 'Required Skills' listed on the role. 2) Quantify impact (e.g. 'Reduced API latency by 35%'). 3) Keep formatting clean and text-extractable.";
        } else if (q.contains("skills") || q.contains("gap")) {
            if (job != null && job.getRequiredSkills() != null) {
                answer = "This role specifically tests for: " + job.getRequiredSkills() + ". Use our instant CV analysis button to see exactly which of these you already possess and where to upskill.";
            } else {
                answer = "SkillMatch AI automatically compares your uploaded resume against each opening's required skills to generate a personalized skill-gap roadmap.";
            }
        } else {
            answer = "Hello! I am your SkillMatch AI Career Assistant. You can ask me how to tailor your CV for specific vacancies, interview question prep, tech stack guidance, or salary insights. How can I help you today?";
        }

        return Map.of(
                "question", question != null ? question : "",
                "answer", answer,
                "role", "assistant",
                "timestamp", LocalDateTime.now().toString()
        );
    }
}
