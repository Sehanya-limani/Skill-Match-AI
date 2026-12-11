package com.example.SkillMatch_AI.controller;

import com.example.SkillMatch_AI.controller.request.ResumeRequest;
import com.example.SkillMatch_AI.model.Resume;
import com.example.SkillMatch_AI.service.ResumeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Path;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping
    @PreAuthorize("hasAnyRole('JOB_SEEKER', 'ADMIN')")
    public Resume create(@Valid @RequestBody ResumeRequest request) {
        return resumeService.create(request);
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('JOB_SEEKER', 'ADMIN')")
    public Resume upload(@RequestParam("file") MultipartFile file) {
        return resumeService.upload(file);
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('JOB_SEEKER', 'ADMIN')")
    public List<Resume> mine() {
        return resumeService.getMine();
    }

    @GetMapping("/{id}")
    public Resume byId(@PathVariable Long id) {
        return resumeService.getById(id);
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("hasAnyRole('JOB_SEEKER', 'EMPLOYER', 'ADMIN')")
    public ResponseEntity<FileSystemResource> download(@PathVariable Long id) {
        Resume resume = resumeService.getById(id);
        Path file = resumeService.getFile(id);
        MediaType contentType = "application/pdf".equals(resume.getFileType()) ? MediaType.APPLICATION_PDF : MediaType.TEXT_PLAIN;
        return ResponseEntity.ok()
                .contentType(contentType)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(resume.getFileName()).build().toString())
                .body(new FileSystemResource(file));
    }
}
