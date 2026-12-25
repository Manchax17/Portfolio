package dev.manchax17.portfolio.identity;

import dev.manchax17.portfolio.TestcontainersConfiguration;
import dev.manchax17.portfolio.community.ForumComment;
import dev.manchax17.portfolio.community.ForumCommentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Set;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Editable profile flow: PUT /api/v1/me/profile renames the author shown on
 * comments; GET /api/v1/users/{handle} serves the public card.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class MeProfileEndpointTest {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private AppUserRepository users;

	@Autowired
	private ForumCommentRepository comments;

	private OAuth2AuthenticationToken tokenFor(String subject) {
		var principal = new DefaultOAuth2User(
				Set.of(new SimpleGrantedAuthority("ROLE_MEMBER")),
				Map.of("sub", subject),
				"sub");
		return new OAuth2AuthenticationToken(principal, principal.getAuthorities(), "google");
	}

	@Test
	void updateProfileChangesPublicAuthorName() throws Exception {
		AppUser account = users.save(new AppUser("google", "profile-subject", "p@example.com", "CuentaDe TesteosManchax", null));
		comments.save(new ForumComment(account, null, "hola foro", "es"));
		var asUser = authentication(tokenFor("profile-subject"));

		mockMvc.perform(put("/api/v1/me/profile")
						.with(asUser)
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"displayName\":\"Manchax\",\"handle\":\"manchax\",\"bio\":\"dev portfolio\",\"avatarUrl\":\"https://example.com/me.png\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.displayName").value("Manchax"))
				.andExpect(jsonPath("$.handle").value("manchax"))
				.andExpect(jsonPath("$.bio").value("dev portfolio"));

		// Public profile by handle
		mockMvc.perform(get("/api/v1/users/manchax"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.displayName").value("Manchax"))
				.andExpect(jsonPath("$.commentCount").value(1));

		// Comments now show the chosen name, with an authorId to link to
		mockMvc.perform(get("/api/v1/community/comments?lang=es"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.content[0].authorName").value("Manchax"))
				.andExpect(jsonPath("$.content[0].authorId").value(account.getId().toString()));
	}

	@Test
	void takenHandleConflicts() throws Exception {
		AppUser owner = users.save(new AppUser("google", "profile-owner", "o@example.com", "Owner", null));
		owner.setHandle("taken");
		users.save(owner);
		users.save(new AppUser("google", "profile-third", "t@example.com", "Third", null));

		mockMvc.perform(put("/api/v1/me/profile")
						.with(authentication(tokenFor("profile-third")))
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"displayName\":\"Third\",\"handle\":\"taken\"}"))
				.andExpect(status().isConflict());
	}
}
