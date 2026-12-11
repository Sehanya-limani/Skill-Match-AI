package com.example.SkillMatch_AI.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
@Slf4j
public class RateLimitingAndAuditFilter extends OncePerRequestFilter {

    private static final int MAX_AUTH_REQUESTS_PER_MINUTE = 60;
    private final ConcurrentHashMap<String, RequestCounter> requestCounts = new ConcurrentHashMap<>();

    private record RequestCounter(AtomicInteger count, long resetTime) {}

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        String clientIp = getClientIp(request);
        long startTime = System.currentTimeMillis();

        // 1. Rate Limiting for Auth Endpoints
        if (path.startsWith("/api/auth/")) {
            long now = System.currentTimeMillis();
            RequestCounter counter = requestCounts.compute(clientIp, (key, existing) -> {
                if (existing == null || now > existing.resetTime()) {
                    return new RequestCounter(new AtomicInteger(1), now + 60_000);
                }
                existing.count().incrementAndGet();
                return existing;
            });

            if (counter.count().get() > MAX_AUTH_REQUESTS_PER_MINUTE) {
                log.warn("[RATE_LIMIT_EXCEEDED] Client IP {} exceeded authentication limit on {}", clientIp, path);
                response.setStatus(429);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"Too many requests. Please wait a minute before retrying.\"}");
                return;
            }
        }

        // 2. Add Security Headers
        response.setHeader("X-Content-Type-Options", "nosniff");
        response.setHeader("X-Frame-Options", "SAMEORIGIN");
        response.setHeader("X-XSS-Protection", "1; mode=block");

        try {
            filterChain.doFilter(request, response);
        } finally {
            long duration = System.currentTimeMillis() - startTime;
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName()))
                    ? auth.getName() : "anonymous";

            // 3. Security Audit Logging
            if (!path.startsWith("/h2-console") && !path.startsWith("/static") && !path.endsWith(".ico")) {
                log.info("[AUDIT] User: {} | IP: {} | Method: {} | URI: {} | Status: {} | Duration: {}ms",
                        username, clientIp, request.getMethod(), path, response.getStatus(), duration);
            }
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
