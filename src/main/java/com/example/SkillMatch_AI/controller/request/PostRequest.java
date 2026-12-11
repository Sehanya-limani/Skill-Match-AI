package com.example.SkillMatch_AI.controller.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PostRequest {

    @NotBlank(message = "Post content is required")
    @Size(min = 1, max = 2000, message = "Post must be between 1 and 2000 characters")
    private String content;

    private String postType = "UPDATE";

    private Long jobId;
}
