package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.identity.AppUser;
import dev.manchax17.portfolio.identity.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Forum comment rules: public reading, authenticated writing (FR-COMMUNITY-002),
 * one nesting level for replies, one vote per user (FR-COMMUNITY-004:
 * repeating the same vote removes it, the opposite vote switches it),
 * language tag per comment with public filtering, and deletion only by
 * the author or staff roles.
 */
@Service
public class CommentService {

	public enum SortMode {
		RECENT,
		TOP,
		DISCUSSED
	}

	private final ForumCommentRepository comments;
	private final ForumCommentVoteRepository votes;

	public CommentService(ForumCommentRepository comments, ForumCommentVoteRepository votes) {
		this.comments = comments;
		this.votes = votes;
	}

	@Transactional(readOnly = true)
	public Page<CommentDtos.CommentResponse> listTopLevel(String lang, String q, SortMode sort, Pageable pageable, AppUser currentUser) {
		String langFilter = "es".equals(lang) || "en".equals(lang) ? lang : null;
		String query = q == null || q.isBlank() ? null : q.trim();
		Page<ForumComment> page = switch (sort) {
			case TOP -> comments.findTopLevelTop(langFilter, query, PageRequest.of(pageable.getPageNumber(), pageable.getPageSize()));
			case DISCUSSED -> comments.findTopLevelDiscussed(langFilter, query, PageRequest.of(pageable.getPageNumber(), pageable.getPageSize()));
			case RECENT -> comments.findTopLevelRecent(
					langFilter,
					query,
					PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by(Sort.Direction.DESC, "createdAt")));
		};
		return page.map(comment -> toResponse(comment, currentUser));
	}

	@Transactional
	public CommentDtos.CommentResponse create(AppUser author, String rawBody, String lang) {
		ForumComment comment = new ForumComment(author, null, normalizeBody(rawBody), lang);
		return toResponse(comments.save(comment), author);
	}

	@Transactional
	public CommentDtos.CommentResponse reply(AppUser author, UUID parentId, String rawBody, String lang) {
		ForumComment parent = comments.findById(parentId)
				.filter(candidate -> !candidate.isDeleted())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "comment not found"));
		// One nesting level: replies to a reply attach to its top-level parent.
		ForumComment root = parent.getParent() != null ? parent.getParent() : parent;
		if (root.isDeleted()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "comment not found");
		}
		ForumComment reply = new ForumComment(author, root, normalizeBody(rawBody), lang);
		return toResponse(comments.save(reply), author);
	}

	@Transactional
	public CommentDtos.VoteResponse vote(AppUser user, UUID commentId, int value) {
		if (value != 1 && value != -1) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "value must be 1 or -1");
		}
		ForumComment comment = comments.findById(commentId)
				.filter(candidate -> !candidate.isDeleted())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "comment not found"));
		int myVote;
		var existing = votes.findByUserAndComment(user, comment);
		if (existing.isPresent() && existing.get().getValue() == value) {
			votes.delete(existing.get());
			myVote = 0;
		} else if (existing.isPresent()) {
			existing.get().setValue(value);
			votes.save(existing.get());
			myVote = value;
		} else {
			votes.save(new ForumCommentVote(user, comment, value));
			myVote = value;
		}
		return new CommentDtos.VoteResponse(commentId, votes.sumByCommentId(commentId), myVote);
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

	private CommentDtos.CommentResponse toResponse(ForumComment comment, AppUser currentUser) {
		List<ForumComment> replies = comments.findByParentIdAndDeletedAtIsNullOrderByCreatedAtAsc(comment.getId());
		Map<UUID, Integer> myVotes = new HashMap<>();
		if (currentUser != null) {
			java.util.Set<UUID> ids = new java.util.HashSet<>();
			ids.add(comment.getId());
			replies.forEach(reply -> ids.add(reply.getId()));
			for (ForumCommentVote vote : votes.findByUserIdAndCommentIdIn(currentUser.getId(), ids)) {
				myVotes.put(vote.getComment().getId(), vote.getValue());
			}
		}
		List<CommentDtos.CommentResponse> replyResponses = replies.stream()
				.map(reply -> new CommentDtos.CommentResponse(
						reply.getId(),
						reply.getAuthor().getId(),
						reply.getAuthor().getDisplayName(),
						reply.getAuthor().getAvatarUrl(),
						reply.getBody(),
						reply.getLang(),
						reply.getCreatedAt(),
						votes.sumByCommentId(reply.getId()),
						myVotes.getOrDefault(reply.getId(), 0),
						0,
						List.of()))
				.toList();
		return new CommentDtos.CommentResponse(
				comment.getId(),
				comment.getAuthor().getId(),
				comment.getAuthor().getDisplayName(),
				comment.getAuthor().getAvatarUrl(),
				comment.getBody(),
				comment.getLang(),
				comment.getCreatedAt(),
				votes.sumByCommentId(comment.getId()),
				myVotes.getOrDefault(comment.getId(), 0),
				replies.size(),
				replyResponses);
	}

	private static String normalizeBody(String rawBody) {
		if (rawBody == null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
		}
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
