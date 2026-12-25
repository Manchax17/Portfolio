package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.identity.AppUser;
import dev.manchax17.portfolio.identity.AppUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Dev seed: creates the bilingual demo set once, then skips idempotently. */
class ForumSeedRunnerTest {

	private AppUserRepository users;
	private ForumCommentRepository comments;
	private ForumCommentVoteRepository votes;
	private ForumSeedRunner runner;

	@BeforeEach
	void setUp() {
		users = mock(AppUserRepository.class);
		comments = mock(ForumCommentRepository.class);
		votes = mock(ForumCommentVoteRepository.class);
		runner = new ForumSeedRunner(users, comments, votes);
		when(users.save(any(AppUser.class))).thenAnswer(invocation -> {
			AppUser saved = invocation.getArgument(0);
			if (saved.getId() == null) {
				ReflectionTestUtils.setField(saved, "id", UUID.randomUUID());
			}
			return saved;
		});
		when(comments.save(any(ForumComment.class))).thenAnswer(invocation -> {
			ForumComment saved = invocation.getArgument(0);
			if (saved.getId() == null) {
				ReflectionTestUtils.setField(saved, "id", UUID.randomUUID());
			}
			return saved;
		});
		when(votes.save(any(ForumCommentVote.class))).thenAnswer(invocation -> invocation.getArgument(0));
	}

	@Test
	void createsDemoUsersCommentsAndVotesWhenEmpty() {
		when(users.findByProviderSubject(ForumSeedRunner.FIRST_SEED_SUBJECT)).thenReturn(Optional.empty());

		runner.run();

		verify(users, times(4)).save(any(AppUser.class));
		verify(comments, times(9)).save(any(ForumComment.class));
		verify(votes, times(15)).save(any(ForumCommentVote.class));
	}

	@Test
	void skipsEverythingWhenSeedAlreadyPresent() {
		when(users.findByProviderSubject(ForumSeedRunner.FIRST_SEED_SUBJECT))
				.thenReturn(Optional.of(new AppUser("seed", ForumSeedRunner.FIRST_SEED_SUBJECT, "lucia@seed.local", "Demo Lucía", null)));

		runner.run();

		verify(users, never()).save(any(AppUser.class));
		verify(comments, never()).save(any(ForumComment.class));
		verify(votes, never()).save(any(ForumCommentVote.class));
	}
}
