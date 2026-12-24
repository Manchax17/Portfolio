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

/** Pure service rules: nesting, likes and delete authorization. */
class CommentServiceTest {

	private ForumCommentRepository comments;
	private ForumCommentLikeRepository likes;
	private CommentService service;
	private AppUser author;
	private AppUser other;

	@BeforeEach
	void setUp() {
		comments = mock(ForumCommentRepository.class);
		likes = mock(ForumCommentLikeRepository.class);
		service = new CommentService(comments, likes);
		author = user("Author");
		other = user("Other");
		when(comments.save(any(ForumComment.class))).thenAnswer(invocation -> invocation.getArgument(0));
		when(likes.countByCommentId(any())).thenReturn(0L);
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
	void createTopLevelCommentTrimsBody() {
		var response = service.create(author, "  hola foro  ");
		assertThat(response.authorName()).isEqualTo("Author");
		assertThat(response.body()).isEqualTo("hola foro");
		assertThat(response.replies()).isEmpty();
	}

	@Test
	void blankBodyIsRejected() {
		assertThatThrownBy(() -> service.create(author, "   "))
				.isInstanceOf(ResponseStatusException.class);
	}

	@Test
	void replyToReplyAttachesToTopLevelParent() {
		ForumComment root = comment(author, null, "raiz");
		ForumComment child = comment(other, root, "hija");
		when(comments.findById(child.getId())).thenReturn(Optional.of(child));
		when(comments.findByParentIdAndDeletedAtIsNullOrderByCreatedAtAsc(any())).thenReturn(List.of());

		var response = service.reply(other, child.getId(), "respuesta");
		assertThat(response.body()).isEqualTo("respuesta");
	}

	@Test
	void toggleLikeAddsAndRemoves() {
		ForumComment target = comment(author, null, "hola");
		when(comments.findById(target.getId())).thenReturn(Optional.of(target));
		when(likes.existsByUserIdAndCommentId(other.getId(), target.getId())).thenReturn(false, true);

		var first = service.toggleLike(other, target.getId());
		var second = service.toggleLike(other, target.getId());

		assertThat(first.liked()).isTrue();
		assertThat(second.liked()).isFalse();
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
