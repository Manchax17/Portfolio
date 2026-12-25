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
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

/**
 * A forum comment. Top-level comments have no parent; replies point to a
 * top-level comment (one nesting level, enforced by the service).
 * Deletion is soft: deletedAt hides the comment without breaking threads.
 */
@Entity
@Table(name = "forum_comments")
public class ForumComment {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "author_id", nullable = false)
	private AppUser author;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "parent_id")
	private ForumComment parent;

	@Column(name = "body", nullable = false, length = 4000)
	private String body;

	/** UI language of the surface where it was written ("es" | "en"); filterable, never private. */
	@Column(name = "lang", nullable = false, length = 2)
	private String lang = "es";

	@Column(name = "created_at", nullable = false)
	private Instant createdAt;

	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	@Column(name = "deleted_at")
	private Instant deletedAt;

	protected ForumComment() {
	}

	public ForumComment(AppUser author, ForumComment parent, String body) {
		this(author, parent, body, "es");
	}

	public ForumComment(AppUser author, ForumComment parent, String body, String lang) {
		this.author = author;
		this.parent = parent;
		this.body = body;
		this.lang = "en".equals(lang) ? "en" : "es";
	}

	@PrePersist
	void onCreate() {
		Instant now = Instant.now();
		this.createdAt = now;
		this.updatedAt = now;
	}

	@PreUpdate
	void onUpdate() {
		this.updatedAt = Instant.now();
	}

	public void markDeleted() {
		this.deletedAt = Instant.now();
		this.body = "";
	}

	public boolean isDeleted() {
		return deletedAt != null;
	}

	public UUID getId() {
		return id;
	}

	public AppUser getAuthor() {
		return author;
	}

	public ForumComment getParent() {
		return parent;
	}

	public String getBody() {
		return body;
	}

	public String getLang() {
		return lang;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public Instant getUpdatedAt() {
		return updatedAt;
	}

	public Instant getDeletedAt() {
		return deletedAt;
	}
}
