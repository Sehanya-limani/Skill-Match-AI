package com.example.SkillMatch_AI.service;

import com.example.SkillMatch_AI.controller.request.ResumeRequest;
import com.example.SkillMatch_AI.model.Resume;

import java.util.List;
import java.nio.file.Path;
import org.springframework.web.multipart.MultipartFile;

public interface ResumeService {
    Resume create(ResumeRequest request);
    Resume upload(MultipartFile file);
    Resume getById(Long id);
    List<Resume> getMine();
    Path getFile(Long id);
}
