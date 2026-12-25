package dev.manchax17.portfolio.community;

import dev.manchax17.portfolio.identity.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;
import java.util.UUID;

/**
 * One vote per user per comment (FR-COMMUNITY-004): value is +1 (upvote)
 * or -1 (downvote). Repeating the same vote removes it; voting the
 * opposite way switches the stored value.
 */
@Entity
@Table(name = "forum_comment_votes", uniqueConstraints = {
		@UniqueConstraint(name = "uq_forum_comment_votes_user_comment", columnNames = {"user_id", "comment_id"})
})
public class ForumCommentVote {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private AppUser user;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "comment_id", nullable = false)
	private ForumComment comment;

	@Column(name = "value", nullable = false)
	private int value;

	@Column(name = "created_at", nullable = false)
	private Instant createdAt = Instant.now();

	protected ForumCommentVote() {
	}

	public ForumCommentVote(AppUser user, ForumComment comment, int value) {
		this.user = user;
		this.comment = comment;
		this.value = value;
	}

	public void setValue(int value) {
		this.value = value;
	}

	public UUID getId() {
		return id;
	}

	public AppUser getUser() {
		return user;
	}

	public ForumComment getComment() {
		return comment;
	}

	public int getValue() {
		return value;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}
}
