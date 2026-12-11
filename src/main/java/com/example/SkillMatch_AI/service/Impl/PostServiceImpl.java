package com.example.SkillMatch_AI.service.Impl;

import com.example.SkillMatch_AI.controller.request.PostRequest;
import com.example.SkillMatch_AI.model.Job;
import com.example.SkillMatch_AI.model.Post;
import com.example.SkillMatch_AI.repository.JobRepository;
import com.example.SkillMatch_AI.repository.PostRepository;
import com.example.SkillMatch_AI.service.CurrentUserService;
import com.example.SkillMatch_AI.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PostServiceImpl implements PostService {

    private final PostRepository postRepository;
    private final JobRepository jobRepository;
    private final CurrentUserService currentUserService;

    @Override
    @Transactional
    public Post create(PostRequest request) {
        Post post = new Post();
        post.setContent(request.getContent().trim());
        post.setPostType(request.getPostType() != null ? request.getPostType() : "UPDATE");
        post.setAuthor(currentUserService.get());
        if (request.getJobId() != null) {
            Job job = jobRepository.findById(request.getJobId())
                    .orElseThrow(() -> new IllegalArgumentException("Job not found"));
            post.setJob(job);
            post.setPostType("JOB");
        }
        return postRepository.save(post);
    }

    @Override
    public List<Post> feed() {
        return postRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public List<Post> byAuthor(Long authorId) {
        return postRepository.findByAuthorIdOrderByCreatedAtDesc(authorId);
    }
}
