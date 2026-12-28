package dev.manchax17.portfolio.identity;

import dev.manchax17.portfolio.TestcontainersConfiguration;
import dev.manchax17.portfolio.community.ForumCommentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mail.MailSender;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Email/password lifecycle over HTTP with a capturing fake mail sender:
 * register → verify (link from the captured mail) → login → post gate →
 * password reset with the mailed token. No real SMTP or Google involved.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import({TestcontainersConfiguration.class, EmailAuthFlowHttpTest.CapturingMailConfig.class})
@Transactional
class EmailAuthFlowHttpTest {

	@TestConfiguration
	static class CapturingMailConfig {

		static final List<SimpleMailMessage> SENT = new ArrayList<>();

		@Bean
		JavaMailSender capturingMailSender() {
			JavaMailSender sender = org.mockito.Mockito.mock(JavaMailSender.class);
			org.mockito.Mockito.doAnswer(invocation -> {
				Object payload = invocation.getArgument(0);
				if (payload instanceof SimpleMailMessage[] batch) {
					SENT.addAll(java.util.List.of(batch));
				} else if (payload instanceof SimpleMailMessage simple) {
					SENT.add(simple);
				}
				return null;
			}).when(sender).send(org.mockito.ArgumentMatchers.any(SimpleMailMessage.class));
			org.mockito.Mockito.doAnswer(invocation -> {
				Object payload = invocation.getArgument(0);
				if (payload instanceof SimpleMailMessage[] batch) {
					SENT.addAll(java.util.List.of(batch));
				}
				return null;
			}).when(sender).send(org.mockito.ArgumentMatchers.any(SimpleMailMessage[].class));
			return sender;
		}
	}

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private AppUserRepository users;

	@Autowired
	private ForumCommentRepository comments;



	private String tokenFromLastMail() {
		SimpleMailMessage last = CapturingMailConfig.SENT.get(CapturingMailConfig.SENT.size() - 1);
		String text = last.getText();
		assertThat(text).isNotNull();
		int idx = text.indexOf("token=");
		assertThat(idx).isGreaterThan(0);
		return text.substring(idx + "token=".length()).split("\\s")[0].trim();
	}

	@Test
	void registerVerifyLoginAndPostGate() throws Exception {
		CapturingMailConfig.SENT.clear();

		// Register (password >= 10 chars) → verification mail captured
		mockMvc.perform(post("/api/v1/auth/email/register")
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"email\":\"flow@example.com\",\"displayName\":\"Flow Tester\",\"password\":\"una-clave-muy-segura\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.displayName").value("Flow Tester"));

		assertThat(users.findByEmailIgnoreCase("flow@example.com")).isPresent();
		AppUser account = users.findByEmailIgnoreCase("flow@example.com").orElseThrow();
		assertThat(account.getPasswordHash()).startsWith("$2");
		assertThat(account.isEmailVerified()).isFalse();
		assertThat(CapturingMailConfig.SENT).hasSize(1);

		// Login works pre-verification, but posting is gated (403)
		var login = mockMvc.perform(post("/api/v1/auth/email/login")
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"email\":\"flow@example.com\",\"password\":\"una-clave-muy-segura\"}"))
				.andExpect(status().isOk())
				.andReturn();
		// Reuse the real session cookie (JDBC-backed) like a browser would.
		String sessionCookie = java.util.Arrays.stream(login.getResponse().getHeader("Set-Cookie") == null ? new String[0] : login.getResponse().getHeaders("Set-Cookie").toArray(String[]::new))
				.filter(h -> h.startsWith("SESSION="))
				.map(h -> h.split(";")[0])
				.findFirst()
				.orElseThrow(() -> new AssertionError("no SESSION cookie from login"));
		assertThat(sessionCookie).isNotBlank();

		mockMvc.perform(post("/api/v1/community/comments")
						.cookie(new jakarta.servlet.http.Cookie("SESSION", sessionCookie.split("=", 2)[1]))
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"body\":\"todavia no deberia poder\",\"lang\":\"es\"}"))
				.andExpect(status().isForbidden());

		// Verify via the mailed token → now posting works
		String verifyToken = tokenFromLastMail();
		mockMvc.perform(get("/api/v1/auth/email/verify").param("token", verifyToken))
				.andExpect(status().isOk());
		assertThat(users.findByEmailIgnoreCase("flow@example.com").orElseThrow().isEmailVerified()).isTrue();

		mockMvc.perform(post("/api/v1/community/comments")
						.cookie(new jakarta.servlet.http.Cookie("SESSION", sessionCookie.split("=", 2)[1]))
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"body\":\"ya verificado\",\"lang\":\"es\"}"))
				.andExpect(status().isCreated());
		assertThat(comments.findAll()).hasSize(1);
	}

	@Test
	void passwordResetFlowAndWrongPasswordRejected() throws Exception {
		CapturingMailConfig.SENT.clear();
		users.save(AppUser.emailAccount("reset@example.com", "Resettable", "$2a$10$fakehashfortestonly00000000000000000000000000000"));

		mockMvc.perform(post("/api/v1/auth/email/login")
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"email\":\"reset@example.com\",\"password\":\"wrong-password\"}"))
				.andExpect(status().isUnauthorized());

		// Reset request is enumeration-safe (200 either way) and mails a token for real accounts with passwords
		AppUser real = users.save(AppUser.emailAccount("reset2@example.com", "Real User",
				new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode("una-clave-muy-segura")));
		mockMvc.perform(post("/api/v1/auth/email/reset-request")
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"email\":\"reset2@example.com\"}"))
				.andExpect(status().isOk());
		assertThat(CapturingMailConfig.SENT).isNotEmpty();

		String resetToken = tokenFromLastMail();
		mockMvc.perform(post("/api/v1/auth/email/reset")
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"token\":\"" + resetToken + "\",\"newPassword\":\"otra-clave-distinta-9\"}"))
				.andExpect(status().isOk());

		// New password logs in; old one does not
		mockMvc.perform(post("/api/v1/auth/email/login")
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"email\":\"reset2@example.com\",\"password\":\"otra-clave-distinta-9\"}"))
				.andExpect(status().isOk());
		mockMvc.perform(post("/api/v1/auth/email/login")
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"email\":\"reset2@example.com\",\"password\":\"una-clave-muy-segura\"}"))
				.andExpect(status().isUnauthorized());
		assertThat(real.getId()).isNotNull();
	}
}
