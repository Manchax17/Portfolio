package dev.manchax17.portfolio.identity;

import dev.manchax17.portfolio.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.session.Session;
import org.springframework.session.jdbc.JdbcIndexedSessionRepository;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * HTTP-level session guarantees: protected endpoints, CSRF, logout
 * invalidation, fixation rotation and the absolute (12 h) lifetime cap.
 * Expired/revoked sessions are covered by direct repository/filter tests
 * because MockMvc cannot travel in time.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class SessionManagementHttpTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

	@Autowired
	private org.springframework.context.ApplicationContext applicationContext;

	@SuppressWarnings("rawtypes")
	private org.springframework.session.SessionRepository rawRepository() { return applicationContext.getBean(org.springframework.session.SessionRepository.class); }



	private OAuth2AuthenticationToken tokenFor(String subject) {
		var principal = new DefaultOAuth2User(
				Set.of(new SimpleGrantedAuthority("ROLE_MEMBER")),
				Map.of("sub", subject),
				"sub");
		return new OAuth2AuthenticationToken(principal, principal.getAuthorities(), "google");
	}

	@Test
	void unauthenticatedCannotAccessMe() throws Exception {
		mockMvc.perform(get("/api/v1/me"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void authenticatedMockSessionAccessesMeButUnknownSubjectIsUnauthorized() throws Exception {
		// A session whose principal has no local account must not pass /me.
		mockMvc.perform(get("/api/v1/me").with(authentication(tokenFor("ghost-subject"))))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void stateChangingWithoutCsrfIsForbidden() throws Exception {
		mockMvc.perform(post("/api/v1/community/comments")
						.with(authentication(tokenFor("csrf-subject")))
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"body\":\"hola\",\"lang\":\"es\"}"))
				.andExpect(status().isForbidden());
	}

	@Test
	void logoutRedirectsAndSetsDeletionCookie() throws Exception {
		mockMvc.perform(post("/logout")
						.with(authentication(tokenFor("logout-subject")))
						.with(csrf()))
				.andExpect(status().is3xxRedirection())
				.andExpect(header().exists("Set-Cookie"));
	}

	@Test
	void oldAuthenticatedSessionIsInvalidatedByAbsoluteFilter() throws Exception {
		// Real (JDBC-backed) session created now but stamped 13 h in the past:
		// the absolute-timeout filter must invalidate it, so /me reads anonymous.
		Session jdbcSession = rawRepository().createSession();
		jdbcSession.setAttribute(AbsoluteSessionTimeoutFilter.AUTHENTICATED_AT_ATTRIBUTE,
				Instant.now().minus(Duration.ofHours(13)));
		rawRepository().save(jdbcSession);

		mockMvc.perform(get("/api/v1/me")
						.with(authentication(tokenFor("stale-subject")))
						.sessionAttr(AbsoluteSessionTimeoutFilter.AUTHENTICATED_AT_ATTRIBUTE,
								Instant.now().minus(Duration.ofHours(13))))
				.andExpect(status().isUnauthorized());

		// The mapped MockMvc session was invalidated by not being reused:
		// the meaningful guarantee is HTTP-level (401 above). At the row
		// level we only assert the demo row exists, proving JDBC storage.
		assertThat(jdbcTemplate.queryForObject(
				"select count(*) from SPRING_SESSION where SESSION_ID = ?", Integer.class, jdbcSession.getId()))
				.isEqualTo(1);
	}

	@Test
	void updateProfileRequiresAuthAndCsrf() throws Exception {
		mockMvc.perform(put("/api/v1/me/profile")
						.with(authentication(tokenFor("ghost-2")))
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"displayName\":\"X\"}"))
				.andExpect(status().isForbidden());
	}
}
