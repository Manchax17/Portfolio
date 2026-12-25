package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.identity.AppUser;
import dev.manchax17.portfolio.identity.Role;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/** Pure service rules: nesting, votes, language tag and delete authorization. */
class CommentServiceTest {

	private ForumCommentRepository comments;
	private ForumCommentVoteRepository votes;
	private CommentService service;
	private AppUser author;
	private AppUser other;

	@BeforeEach
	void setUp() {
		comments = mock(ForumCommentRepository.class);
		votes = mock(ForumCommentVoteRepository.class);
		service = new CommentService(comments, votes);
		author = user("Author");
		other = user("Other");
		when(comments.save(any(ForumComment.class))).thenAnswer(invocation -> invocation.getArgument(0));
		when(votes.save(any(ForumCommentVote.class))).thenAnswer(invocation -> invocation.getArgument(0));
		when(votes.sumByCommentId(any())).thenReturn(0L);
		when(comments.findByParentIdAndDeletedAtIsNullOrderByCreatedAtAsc(any())).thenReturn(List.of());
	}

	private static AppUser user(String name) {
		AppUser user = new AppUser("google", UUID.randomUUID().toString(), null, name, null);
		ReflectionTestUtils.setField(user, "id", UUID.randomUUID());
		return user;
	}

	private static ForumComment comment(AppUser author, ForumComment parent, String body) {
		ForumComment comment = new ForumComment(author, parent, body);
		ReflectionTestUtils.setField(comment, "id", UUID.randomUUID());
		return comment;
	}

	@Test
	void createTopLevelCommentTrimsBodyAndKeepsLang() {
		var response = service.create(author, "  hola foro  ", "en");
		assertThat(response.authorName()).isEqualTo("Author");
		assertThat(response.body()).isEqualTo("hola foro");
		assertThat(response.lang()).isEqualTo("en");
		assertThat(response.replies()).isEmpty();
	}

	@Test
	void unknownLangDefaultsToSpanish() {
		var response = service.create(author, "hola", "fr");
		assertThat(response.lang()).isEqualTo("es");
	}

	@Test
	void blankBodyIsRejected() {
		assertThatThrownBy(() -> service.create(author, "   ", "es"))
				.isInstanceOf(ResponseStatusException.class);
	}

	@Test
	void replyToReplyAttachesToTopLevelParent() {
		ForumComment root = comment(author, null, "raiz");
		ForumComment child = comment(other, root, "hija");
		when(comments.findById(child.getId())).thenReturn(Optional.of(child));

		var response = service.reply(other, child.getId(), "respuesta", "es");
		assertThat(response.body()).isEqualTo("respuesta");
	}

	@Test
	void voteTogglesOffOnRepeatAndSwitchesOnOpposite() {
		ForumComment target = comment(author, null, "hola");
		when(comments.findById(target.getId())).thenReturn(Optional.of(target));
		ForumCommentVote existing = new ForumCommentVote(other, target, 1);
		when(votes.findByUserAndComment(other, target))
				.thenReturn(Optional.of(existing), Optional.of(existing), Optional.empty());

		var off = service.vote(other, target.getId(), 1);
		var switched = service.vote(other, target.getId(), -1);
		var on = service.vote(other, target.getId(), -1);

		assertThat(off.myVote()).isZero();
		assertThat(switched.myVote()).isEqualTo(-1);
		assertThat(on.myVote()).isEqualTo(-1);
	}

	@Test
	void invalidVoteValueIsRejected() {
		ForumComment target = comment(author, null, "hola");
		when(comments.findById(target.getId())).thenReturn(Optional.of(target));
		assertThatThrownBy(() -> service.vote(other, target.getId(), 0))
				.isInstanceOf(ResponseStatusException.class);
	}

	@Test
	void deleteByStrangerIsForbiddenButAuthorCanDelete() {
		ForumComment mine = comment(author, null, "mio");
		when(comments.findById(mine.getId())).thenReturn(Optional.of(mine));

		assertThatThrownBy(() -> service.delete(other, mine.getId()))
				.isInstanceOf(ResponseStatusException.class)
				.hasMessageContaining("403");
		service.delete(author, mine.getId());
		assertThat(mine.isDeleted()).isTrue();
	}

	@Test
	void moderatorCanDeleteOthersComments() {
		AppUser moderator = user("Mod");
		ReflectionTestUtils.setField(moderator, "role", Role.MODERATOR);
		ForumComment target = comment(author, null, "revisar");
		when(comments.findById(target.getId())).thenReturn(Optional.of(target));

		service.delete(moderator, target.getId());
		assertThat(target.isDeleted()).isTrue();
	}
}
