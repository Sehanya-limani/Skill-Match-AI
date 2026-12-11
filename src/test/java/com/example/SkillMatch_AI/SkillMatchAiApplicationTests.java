package com.example.SkillMatch_AI;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(properties = {
		"app.jwt.secret=test-jwt-secret-that-is-long-enough-for-hmac-sha256",
		"app.jwt.expiration-minutes=60",
		"app.cors.allowed-origins=http://localhost:5173",
		"app.resume-storage-path=./target/test-uploads",
		"app.email.enabled=false"
})
@ActiveProfiles("dev")
class SkillMatchAiApplicationTests {

	@Test
	void contextLoads() {
	}

}
