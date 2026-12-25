package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.TestcontainersConfiguration;
import dev.manchax17.portfolio.identity.AppUser;
import dev.manchax17.portfolio.identity.AppUserRepository;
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

import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * HTTP-level downvote/upvote flow: authenticated OAuth2 session, CSRF,
 * vote toggling semantics and myVote/score reflected in the public list.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class CommentVoteEndpointTest {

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
	void downvoteRegistersSwitchesAndTogglesOff() throws Exception {
		AppUser author = users.save(new AppUser("google", "vote-author", "author@example.com", "Author", null));
		AppUser voter = users.save(new AppUser("google", "vote-voter", "voter@example.com", "Voter", null));
		ForumComment comment = comments.save(new ForumComment(author, null, "comentario para votar", "es"));
		var asVoter = authentication(tokenFor("vote-voter"));

		// Downvote: score -1, myVote -1
		mockMvc.perform(post("/api/v1/community/comments/{id}/votes", comment.getId())
						.with(asVoter)
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"value\": -1}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.score").value(-1))
				.andExpect(jsonPath("$.myVote").value(-1));

		// Same downvote again: toggles off
		mockMvc.perform(post("/api/v1/community/comments/{id}/votes", comment.getId())
						.with(asVoter)
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"value\": -1}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.score").value(0))
				.andExpect(jsonPath("$.myVote").value(0));

		// Upvote registers +1 and the public list reflects it for the voter
		mockMvc.perform(post("/api/v1/community/comments/{id}/votes", comment.getId())
						.with(asVoter)
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"value\": 1}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.score").value(1))
				.andExpect(jsonPath("$.myVote").value(1));

		mockMvc.perform(get("/api/v1/community/comments")
						.with(asVoter))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.content[0].score").value(1))
				.andExpect(jsonPath("$.content[0].myVote").value(1))
				.andExpect(jsonPath("$.content[0].lang").value("es"));
	}

	@Test
	void anonymousVoteIsRejected() throws Exception {
		AppUser author = users.save(new AppUser("google", "vote-anon-author", "anauthor@example.com", "Author", null));
		ForumComment comment = comments.save(new ForumComment(author, null, "hola", "es"));

		mockMvc.perform(post("/api/v1/community/comments/{id}/votes", comment.getId())
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"value\": -1}"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void defaultSortIsTopVoted() throws Exception {
		AppUser author = users.save(new AppUser("google", "vote-sort-author", "sauthor@example.com", "Author", null));
		comments.save(new ForumComment(author, null, "sin votos", "es"));
		ForumComment popular = comments.save(new ForumComment(author, null, "muy votado", "es"));
		users.save(new AppUser("google", "vote-sort-voter", "svoter@example.com", "Voter", null));
		var asVoter = authentication(tokenFor("vote-sort-voter"));
		mockMvc.perform(post("/api/v1/community/comments/{id}/votes", popular.getId())
						.with(asVoter)
						.with(csrf())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"value\": 1}"))
				.andExpect(status().isOk());

		// Default (no sort param) must surface the upvoted comment first.
		mockMvc.perform(get("/api/v1/community/comments?lang=es"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.content[0].body").value("muy votado"));
	}
}
