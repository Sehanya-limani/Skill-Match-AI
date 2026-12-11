package com.example.SkillMatch_AI.service;

import com.example.SkillMatch_AI.controller.request.PostRequest;
import com.example.SkillMatch_AI.model.Post;

import java.util.List;

public interface PostService {
    Post create(PostRequest request);
    List<Post> feed();
    List<Post> byAuthor(Long authorId);
}
