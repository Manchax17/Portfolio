package dev.manchax17.portfolio.community;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** API contracts for the community comments endpoints (FR-COMMUNITY-003). */
public final class CommentDtos {

	private CommentDtos() {
	}

	public record CreateCommentRequest(
			@NotBlank @Size(max = 2000) String body) {
	}

	public record CommentResponse(
			UUID id,
			String authorName,
			String authorAvatarUrl,
			String body,
			Instant createdAt,
			long likeCount,
			boolean likedByMe,
			long replyCount,
			List<CommentResponse> replies) {
	}

	public record LikeResponse(UUID commentId, long likeCount, boolean liked) {
	}
}
