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

/** One like per user per comment (FR-COMMUNITY-004); toggling removes the row. */
@Entity
@Table(name = "forum_comment_likes", uniqueConstraints = {
		@UniqueConstraint(name = "uq_forum_comment_likes_user_comment", columnNames = {"user_id", "comment_id"})
})
public class ForumCommentLike {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private AppUser user;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "comment_id", nullable = false)
	private ForumComment comment;

	@Column(name = "created_at", nullable = false)
	private Instant createdAt = Instant.now();

	protected ForumCommentLike() {
	}

	public ForumCommentLike(AppUser user, ForumComment comment) {
		this.user = user;
		this.comment = comment;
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

	public Instant getCreatedAt() {
		return createdAt;
	}
}
