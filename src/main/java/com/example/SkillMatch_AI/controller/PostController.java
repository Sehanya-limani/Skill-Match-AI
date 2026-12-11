package com.example.SkillMatch_AI.controller;

import com.example.SkillMatch_AI.controller.request.PostRequest;
import com.example.SkillMatch_AI.model.Post;
import com.example.SkillMatch_AI.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @GetMapping
    public List<Post> feed() {
        return postService.feed();
    }

    @GetMapping("/user/{userId}")
    public List<Post> byUser(@PathVariable Long userId) {
        return postService.byAuthor(userId);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('JOB_SEEKER', 'EMPLOYER', 'ADMIN')")
    public Post create(@Valid @RequestBody PostRequest request) {
        return postService.create(request);
    }
}
