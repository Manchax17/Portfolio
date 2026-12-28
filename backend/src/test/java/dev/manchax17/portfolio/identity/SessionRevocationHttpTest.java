package dev.manchax17.portfolio.identity;

import dev.manchax17.portfolio.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.session.Session;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Administrative session revocation + role enforcement over HTTP:
 * only ADMIN accounts can revoke, their own sessions are excluded,
 * and revoked rows disappear from SPRING_SESSION.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class SessionRevocationHttpTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private AppUserRepository users;

	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Autowired
	private FindByIndexNameSessionRepository rawSessions;

	private AppUser saveUser(String subject, Role role) {
		AppUser user = users.save(new AppUser("google", subject, subject + "@example.com", subject, null));
		ReflectionTestUtils.setField(user, "role", role);
		return users.save(user);
	}

	private OAuth2AuthenticationToken tokenFor(String subject, Role role) {
		var principal = new DefaultOAuth2User(
				Set.of(new SimpleGrantedAuthority("ROLE_" + role.name())),
				Map.of("sub", subject),
				"sub");
		return new OAuth2AuthenticationToken(principal, principal.getAuthorities(), "google");
	}

	@SuppressWarnings({"unchecked", "rawtypes"})
	private void seedSessionsFor(AppUser target, int count) {
		for (int i = 0; i < count; i++) {
			Session session = ((FindByIndexNameSessionRepository) rawSessions).createSession();
			session.setAttribute(FindByIndexNameSessionRepository.PRINCIPAL_NAME_INDEX_NAME, target.getProviderSubject());
			((FindByIndexNameSessionRepository) rawSessions).save(session);
		}
	}

	@Test
	void adminRevokesAllSessionsOfTargetUser() throws Exception {
		AppUser admin = saveUser("revoke-admin", Role.ADMIN);
		AppUser target = saveUser("revoke-target", Role.MEMBER);
		seedSessionsFor(target, 2);

		mockMvc.perform(delete("/api/v1/admin/users/{id}/sessions", target.getId())
						.with(authentication(tokenFor("revoke-admin", Role.ADMIN)))
						.with(csrf()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.revokedSessions").value(2));

		assertThat(jdbcTemplate.queryForObject(
				"select count(*) from SPRING_SESSION where PRINCIPAL_NAME = ?", Integer.class, target.getProviderSubject()))
				.isZero();
		assertThat(admin.getId()).isNotNull();
	}

	@Test
	void memberCannotRevokeSessions() throws Exception {
		saveUser("revoke-member", Role.MEMBER);
		AppUser target = saveUser("revoke-member-target", Role.MEMBER);

		mockMvc.perform(delete("/api/v1/admin/users/{id}/sessions", target.getId())
						.with(authentication(tokenFor("revoke-member", Role.MEMBER)))
						.with(csrf()))
				.andExpect(status().isForbidden());
	}

	@Test
	void adminCannotRevokeOwnSessions() throws Exception {
		AppUser admin = saveUser("revoke-self", Role.ADMIN);

		mockMvc.perform(delete("/api/v1/admin/users/{id}/sessions", admin.getId())
						.with(authentication(tokenFor("revoke-self", Role.ADMIN)))
						.with(csrf()))
				.andExpect(status().isBadRequest());
	}

	@Test
	void unauthenticatedCannotRevoke() throws Exception {
		AppUser target = saveUser("revoke-anon-target", Role.MEMBER);

		mockMvc.perform(delete("/api/v1/admin/users/{id}/sessions", target.getId())
						.with(csrf()))
				.andExpect(status().isUnauthorized());
	}
}
