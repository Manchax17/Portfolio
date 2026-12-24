package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.identity.AppUser;
import dev.manchax17.portfolio.identity.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/**
 * Forum comment rules: public reading, authenticated writing (FR-COMMUNITY-002),
 * one nesting level for replies, one like per user (FR-COMMUNITY-004), and
 * deletion only by the author or staff roles.
 */
@Service
public class CommentService {

	private final ForumCommentRepository comments;
	private final ForumCommentLikeRepository likes;

	public CommentService(ForumCommentRepository comments, ForumCommentLikeRepository likes) {
		this.comments = comments;
		this.likes = likes;
	}

	@Transactional(readOnly = true)
	public Page<CommentDtos.CommentResponse> listTopLevel(Pageable pageable, AppUser currentUser) {
		Page<ForumComment> page = comments.findByParentIsNullAndDeletedAtIsNull(pageable);
		return page.map(comment -> toResponse(comment, currentUser, Set.of()));
	}

	@Transactional
	public CommentDtos.CommentResponse create(AppUser author, String rawBody) {
		ForumComment comment = new ForumComment(author, null, normalizeBody(rawBody));
		return toResponse(comments.save(comment), author, Set.of());
	}

	@Transactional
	public CommentDtos.CommentResponse reply(AppUser author, UUID parentId, String rawBody) {
		ForumComment parent = comments.findById(parentId)
				.filter(candidate -> !candidate.isDeleted())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "comment not found"));
		// One nesting level: replies to a reply attach to its top-level parent.
		ForumComment root = parent.getParent() != null ? parent.getParent() : parent;
		if (root.isDeleted()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "comment not found");
		}
		ForumComment reply = new ForumComment(author, root, normalizeBody(rawBody));
		return toResponse(comments.save(reply), author, Set.of());
	}

	@Transactional
	public CommentDtos.LikeResponse toggleLike(AppUser user, UUID commentId) {
		ForumComment comment = comments.findById(commentId)
				.filter(candidate -> !candidate.isDeleted())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "comment not found"));
		boolean liked;
		if (likes.existsByUserIdAndCommentId(user.getId(), commentId)) {
			likes.deleteByUserIdAndCommentId(user.getId(), commentId);
			liked = false;
		} else {
			likes.save(new ForumCommentLike(user, comment));
			liked = true;
		}
		return new CommentDtos.LikeResponse(commentId, likes.countByCommentId(commentId), liked);
	}

	@Transactional
	public void delete(AppUser actor, UUID commentId) {
		ForumComment comment = comments.findById(commentId)
				.filter(candidate -> !candidate.isDeleted())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "comment not found"));
		boolean isAuthor = comment.getAuthor().getId().equals(actor.getId());
		boolean isStaff = actor.getRole() == Role.MODERATOR || actor.getRole() == Role.ADMIN;
		if (!isAuthor && !isStaff) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "only the author or staff can delete this comment");
		}
		comment.markDeleted();
		comments.save(comment);
	}

	private CommentDtos.CommentResponse toResponse(ForumComment comment, AppUser currentUser, Set<UUID> likedIdsHint) {
		List<ForumComment> replies = comments.findByParentIdAndDeletedAtIsNullOrderByCreatedAtAsc(comment.getId());
		Set<UUID> likedIds = likedIdsHint;
		if (currentUser != null && likedIds.isEmpty()) {
			Set<UUID> ids = new HashSet<>();
			ids.add(comment.getId());
			replies.forEach(reply -> ids.add(reply.getId()));
			likedIds = new HashSet<>();
			for (ForumCommentLike like : likes.findByUserIdAndCommentIdIn(currentUser.getId(), ids)) {
				likedIds.add(like.getComment().getId());
			}
		}
		final Set<UUID> effectiveLikedIds = likedIds;
		boolean likedByMe = currentUser != null && effectiveLikedIds.contains(comment.getId());
		List<CommentDtos.CommentResponse> replyResponses = replies.stream()
				.map(reply -> new CommentDtos.CommentResponse(
						reply.getId(),
						reply.getAuthor().getDisplayName(),
						reply.getAuthor().getAvatarUrl(),
						reply.getBody(),
						reply.getCreatedAt(),
						likes.countByCommentId(reply.getId()),
						currentUser != null && effectiveLikedIds.contains(reply.getId()),
						0,
						List.of()))
				.toList();
		return new CommentDtos.CommentResponse(
				comment.getId(),
				comment.getAuthor().getDisplayName(),
				comment.getAuthor().getAvatarUrl(),
				comment.getBody(),
				comment.getCreatedAt(),
				likes.countByCommentId(comment.getId()),
				likedByMe,
				replies.size(),
				replyResponses);
	}

	private static String normalizeBody(String rawBody) {
		if (rawBody == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
		}
		// Strip control characters except line breaks/tabs, then trim.
		String cleaned = rawBody.replaceAll("[\\p{Cntrl}&&[^\\n\\r\\t]]", " ").trim();
		if (cleaned.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
		}
		if (cleaned.length() > 2000) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is too long (max 2000 characters)");
		}
		return cleaned;
	}
}
