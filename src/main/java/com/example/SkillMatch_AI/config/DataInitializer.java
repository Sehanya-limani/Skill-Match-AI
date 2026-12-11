package com.example.SkillMatch_AI.config;

import com.example.SkillMatch_AI.model.*;
import com.example.SkillMatch_AI.model.Enum.ApplicationStatus;
import com.example.SkillMatch_AI.model.Enum.ExperienceLevel;
import com.example.SkillMatch_AI.model.Enum.JobStatus;
import com.example.SkillMatch_AI.model.Enum.JobType;
import com.example.SkillMatch_AI.model.Enum.Role;
import com.example.SkillMatch_AI.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final ApplicationRepository applicationRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Seed only a completely new database. Checking a single account leaves a
        // partially created database vulnerable to duplicate-email failures after
        // an interrupted startup.
        if (userRepository.count() > 0) {
            log.info("SkillMatch AI database already initialized. Skipping seed data.");
            return;
        }

        log.info("Initializing SkillMatch AI seed data in PostgreSQL...");

        // 1. Seed Administrator
        User admin = new User();
        admin.setFirstName("Admin");
        admin.setLastName("User");
        admin.setEmail("admin@skillmatch.local");
        admin.setPassword(passwordEncoder.encode("Password123"));
        admin.setPhone("0771234567");
        admin.setRole(Role.ADMIN);
        admin.setBio("System Administrator for SkillMatch AI platform.");
        userRepository.save(admin);

        // 2. Seed Recruiter / Employer
        User employer = new User();
        employer.setFirstName("Sarah");
        employer.setLastName("Jenkins");
        employer.setEmail("employer@skillmatch.local");
        employer.setPassword(passwordEncoder.encode("Password123"));
        employer.setPhone("0777654321");
        employer.setRole(Role.EMPLOYER);
        employer.setBio("Senior Tech Talent Lead at Nexora & Apex AI. Hiring top-tier engineers.");
        userRepository.save(employer);

        // 3. Seed Candidate / Job Seeker
        User candidate = new User();
        candidate.setFirstName("Alex");
        candidate.setLastName("Fernando");
        candidate.setEmail("demo@skillmatch.local");
        candidate.setPassword(passwordEncoder.encode("Password123"));
        candidate.setPhone("0779876543");
        candidate.setRole(Role.JOB_SEEKER);
        candidate.setBio("Full-Stack Software Engineer with 3+ years experience building scalable Java Spring Boot microservices and React web applications.");
        userRepository.save(candidate);

        // 4. Seed Companies
        Company nexora = new Company();
        nexora.setName("Nexora Technologies");
        nexora.setDescription("Nexora is a high-growth cloud engineering and enterprise software innovation firm delivering mission-critical applications.");
        nexora.setWebsite("https://nexora.tech");
        nexora.setLocation("Colombo, Sri Lanka / Hybrid");
        nexora.setVerified(true);
        nexora.setUser(employer);
        companyRepository.save(nexora);

        Company apexAi = new Company();
        apexAi.setName("Apex AI Labs");
        apexAi.setDescription("Apex AI specializes in applied machine learning, LLM fine-tuning, and intelligent developer infrastructure.");
        apexAi.setWebsite("https://apexai.io");
        apexAi.setLocation("Singapore / Remote");
        apexAi.setVerified(true);
        apexAi.setUser(employer);
        companyRepository.save(apexAi);

        Company cloudscale = new Company();
        cloudscale.setName("CloudScale Systems");
        cloudscale.setDescription("Building next-generation distributed event streaming platforms, high-throughput microservices, and Kubernetes systems.");
        cloudscale.setWebsite("https://cloudscale.net");
        cloudscale.setLocation("Remote");
        cloudscale.setVerified(true);
        cloudscale.setUser(employer);
        companyRepository.save(cloudscale);

        // 5. Seed Real Job Postings
        Job job1 = new Job();
        job1.setTitle("Senior Full-Stack Engineer (Java & React)");
        job1.setDescription("We are seeking an experienced Full-Stack Engineer to architect and build scalable enterprise web solutions. You will collaborate closely with product management and lead the migration of microservices onto Kubernetes.");
        job1.setSalary(2400.0);
        job1.setLocation("Colombo / Hybrid");
        job1.setRequiredSkills("Java, Spring Boot, React, TypeScript, PostgreSQL, Docker, REST APIs");
        job1.setJobType(JobType.FULL_TIME);
        job1.setExperienceLevel(ExperienceLevel.SENIOR);
        job1.setStatus(JobStatus.OPEN);
        job1.setUser(employer);
        job1.setCompany(nexora);
        jobRepository.save(job1);

        Job job2 = new Job();
        job2.setTitle("DevOps & Cloud Infrastructure Engineer");
        job2.setDescription("Join our core cloud team to build automated CI/CD pipelines, optimize AWS cloud architecture, and maintain zero-downtime containerized workloads on Kubernetes.");
        job2.setSalary(2600.0);
        job2.setLocation("Remote");
        job2.setRequiredSkills("AWS, Docker, Kubernetes, CI/CD, Linux, Terraform");
        job2.setJobType(JobType.REMOTE);
        job2.setExperienceLevel(ExperienceLevel.MID_LEVEL);
        job2.setStatus(JobStatus.OPEN);
        job2.setUser(employer);
        job2.setCompany(cloudscale);
        jobRepository.save(job2);

        Job job3 = new Job();
        job3.setTitle("Frontend React Developer");
        job3.setDescription("Develop pixel-perfect, accessible, and high-performance user interfaces using React, TypeScript, and modern styling libraries. Collaborate with UI/UX designers to deliver delightful customer experiences.");
        job3.setSalary(1700.0);
        job3.setLocation("Colombo, Sri Lanka");
        job3.setRequiredSkills("React, TypeScript, Tailwind CSS, Redux, HTML, CSS, JavaScript");
        job3.setJobType(JobType.FULL_TIME);
        job3.setExperienceLevel(ExperienceLevel.MID_LEVEL);
        job3.setStatus(JobStatus.OPEN);
        job3.setUser(employer);
        job3.setCompany(apexAi);
        jobRepository.save(job3);

        Job job4 = new Job();
        job4.setTitle("AI / Machine Learning Engineer");
        job4.setDescription("Design and productionize machine learning models, build retrieval-augmented generation (RAG) pipelines, and integrate conversational AI into enterprise workflows.");
        job4.setSalary(2900.0);
        job4.setLocation("Remote");
        job4.setRequiredSkills("Python, FastAPI, PyTorch, LangChain, PostgreSQL, Docker");
        job4.setJobType(JobType.FULL_TIME);
        job4.setExperienceLevel(ExperienceLevel.SENIOR);
        job4.setStatus(JobStatus.OPEN);
        job4.setUser(employer);
        job4.setCompany(apexAi);
        jobRepository.save(job4);

        Job job5 = new Job();
        job5.setTitle("Junior Java Backend Developer");
        job5.setDescription("Exciting opportunity for junior software engineers to contribute to high-performance Java 21 microservices, write clean REST APIs, and learn production CI/CD workflows.");
        job5.setSalary(1100.0);
        job5.setLocation("Colombo, Sri Lanka");
        job5.setRequiredSkills("Java, Spring Boot, PostgreSQL, Git, REST APIs, OOP");
        job5.setJobType(JobType.FULL_TIME);
        job5.setExperienceLevel(ExperienceLevel.JUNIOR);
        job5.setStatus(JobStatus.OPEN);
        job5.setUser(employer);
        job5.setCompany(nexora);
        jobRepository.save(job5);

        // 6. Seed Resume for Alex
        Resume resume = new Resume();
        resume.setFileName("Alex_Fernando_FullStack_Resume.pdf");
        resume.setFileType("application/pdf");
        resume.setStoragePath("./data/uploads/resumes/Alex_Fernando_FullStack_Resume.pdf");
        resume.setExtractedText("Alex Fernando | Senior Software Engineer. Expertise in Java, Spring Boot, React, TypeScript, PostgreSQL, Docker, REST APIs, Git, Microservices, Tailwind CSS. Led multiple production launches with 99.9% uptime.");
        resume.setUser(candidate);
        resumeRepository.save(resume);

        // 7. Seed Initial Application
        Application app = new Application();
        app.setApplicant(candidate);
        app.setJob(job1);
        app.setResume(resume);
        app.setStatus(ApplicationStatus.APPLIED);
        app.setMatchScore(94.0);
        app.setAiSummary("Excellent skill overlap for Senior Full-Stack Engineer: matched Java, Spring Boot, React, TypeScript, and PostgreSQL. Candidate is highly recommended for technical screening.");
        app.setAppliedAt(LocalDateTime.now().minusDays(1));
        applicationRepository.save(app);

        // 8. Seed In-App Notifications
        Notification n1 = new Notification();
        n1.setTitle("Application Submitted Successfully");
        n1.setMessage("Your application for Senior Full-Stack Engineer at Nexora Technologies has been delivered.");
        n1.setIsRead(false);
        n1.setRecipient(candidate);
        notificationRepository.save(n1);

        Notification n2 = new Notification();
        n2.setTitle("AI Match Verified: 94%");
        n2.setMessage("Your resume scored a 94% compatibility match for the Senior Full-Stack Engineer opening.");
        n2.setIsRead(false);
        n2.setRecipient(candidate);
        notificationRepository.save(n2);

        Notification n3 = new Notification();
        n3.setTitle("New Qualified Applicant");
        n3.setMessage("Alex Fernando applied for Senior Full-Stack Engineer with a 94% AI match score.");
        n3.setIsRead(false);
        n3.setRecipient(employer);
        notificationRepository.save(n3);

        log.info("SkillMatch AI PostgreSQL database seeded successfully!");
    }
}
