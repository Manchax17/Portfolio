package dev.manchax17.portfolio.community;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** API contracts for the community comments endpoints (FR-COMMUNITY-003/004). */
public final class CommentDtos {

	private CommentDtos() {
	}

	public record CreateCommentRequest(
			@NotBlank @Size(max = 2000) String body,
			/** UI language the comment was written from ("es" | "en"); null defaults to "es". */
			@Pattern(regexp = "es|en") String lang) {
	}

	public record CommentResponse(
			UUID id,
			UUID authorId,
			String authorName,
			String authorAvatarUrl,
			String body,
			String lang,
			Instant createdAt,
			long score,
			int myVote,
			long replyCount,
			List<CommentResponse> replies) {
	}

	public record VoteRequest(int value) {
	}

	public record VoteResponse(UUID commentId, long score, int myVote) {
	}
}
