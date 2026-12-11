package com.example.SkillMatch_AI.service.Impl;

import com.example.SkillMatch_AI.controller.request.ResumeRequest;
import com.example.SkillMatch_AI.model.Resume;
import com.example.SkillMatch_AI.model.User;
import com.example.SkillMatch_AI.repository.ResumeRepository;
import com.example.SkillMatch_AI.repository.ApplicationRepository;
import com.example.SkillMatch_AI.service.CurrentUserService;
import com.example.SkillMatch_AI.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.multipart.MultipartFile;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResumeServiceImpl implements ResumeService {

    private final ResumeRepository resumeRepository;
    private final ApplicationRepository applicationRepository;
    private final CurrentUserService currentUserService;

    @Value("${app.resume-storage-path}")
    private String resumeStoragePath;

    @Override
    @Transactional
    public Resume create(ResumeRequest request) {
        User currentUser = currentUserService.get();
        Resume resume = new Resume();
        resume.setUser(currentUser);
        resume.setFileName(request.getFileName());
        resume.setFileUrl(request.getFileUrl());
        resume.setFileType(request.getFileType());
        resume.setExtractedText(request.getExtractedText());
        return resumeRepository.save(resume);
    }

    @Override
    @Transactional
    public Resume upload(MultipartFile file) {
        if (file.isEmpty() || file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("Upload a non-empty resume no larger than 5 MB");
        }

        User currentUser = currentUserService.get();
        String originalName = file.getOriginalFilename() == null ? "resume" : file.getOriginalFilename();
        String extension = originalName.contains(".") ? originalName.substring(originalName.lastIndexOf('.')).toLowerCase(Locale.ROOT) : "";
        if (!extension.equals(".pdf") && !extension.equals(".txt")) {
            throw new IllegalArgumentException("Only PDF and TXT resume files are supported");
        }

        try {
            Path userDirectory = Path.of(resumeStoragePath).toAbsolutePath().normalize().resolve(String.valueOf(currentUser.getId()));
            Files.createDirectories(userDirectory);
            Path destination = userDirectory.resolve(UUID.randomUUID() + extension).normalize();
            if (!destination.startsWith(userDirectory)) {
                throw new IllegalArgumentException("Invalid upload path");
            }
            Files.copy(file.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);

            Resume resume = new Resume();
            resume.setUser(currentUser);
            resume.setFileName(originalName.replaceAll("[\\r\\n]", ""));
            resume.setFileType(extension.equals(".pdf") ? "application/pdf" : "text/plain");
            resume.setStoragePath(destination.toString());
            resume.setFileUrl(null);
            resume.setExtractedText(extractText(destination, extension));
            Resume saved = resumeRepository.save(resume);
            saved.setFileUrl("/api/resumes/" + saved.getId() + "/download");
            return resumeRepository.save(saved);
        } catch (IOException exception) {
            throw new IllegalStateException("Could not store the resume", exception);
        }
    }

    @Override
    public Resume getById(Long id) {
        Resume resume = resumeRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Resume not found"));
        User currentUser = currentUserService.get();
        boolean ownsResume = currentUser.getId().equals(resume.getUser().getId());
        boolean reviewingApplicant = currentUser.getRole() == com.example.SkillMatch_AI.model.Enum.Role.EMPLOYER
                && applicationRepository.existsByResumeIdAndJobUserId(resume.getId(), currentUser.getId());
        if (!ownsResume && !reviewingApplicant && !currentUserService.isAdmin()) {
            throw new org.springframework.security.access.AccessDeniedException("You cannot access this resume");
        }
        return resume;
    }

    @Override
    public List<Resume> getMine() {
        return resumeRepository.findByUserId(currentUserService.get().getId());
    }

    @Override
    public Path getFile(Long id) {
        Resume resume = getById(id);
        if (resume.getStoragePath() == null || resume.getStoragePath().isBlank()) {
            throw new IllegalArgumentException("This resume does not have an uploaded file");
        }
        Path path = Path.of(resume.getStoragePath()).toAbsolutePath().normalize();
        if (!Files.isRegularFile(path)) {
            throw new IllegalArgumentException("Resume file is no longer available");
        }
        return path;
    }

    private String extractText(Path file, String extension) throws IOException {
        if (extension.equals(".txt")) {
            return Files.readString(file).trim();
        }
        try (PDDocument document = Loader.loadPDF(file.toFile())) {
            return new PDFTextStripper().getText(document).trim();
        }
    }
}
