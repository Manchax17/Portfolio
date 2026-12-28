package dev.manchax17.portfolio.identity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;
import java.util.UUID;

/**
 * A community account created on first OAuth2/OIDC sign-in (ADR-0008).
 * The external subject (e.g. Google "sub") is the stable identity key;
 * no passwords are ever stored.
 */
@Entity
@Table(name = "app_users", uniqueConstraints = {
		@UniqueConstraint(name = "uq_app_users_subject", columnNames = "provider_subject"),
		@UniqueConstraint(name = "uq_app_users_email", columnNames = "email")
})
public class AppUser {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@Column(name = "provider", nullable = false, length = 32)
	private String provider;

	@Column(name = "provider_subject", nullable = false, length = 255)
	private String providerSubject;

	@Column(name = "email", length = 320)
	private String email;

	/** BCrypt hash for email/password accounts; null for OAuth-only accounts. */
	@Column(name = "password_hash", length = 100)
	private String passwordHash;

	/** Email accounts must verify before posting; Google accounts start verified. */
	@Column(name = "email_verified", nullable = false)
	private boolean emailVerified;

	@Column(name = "display_name", nullable = false, length = 120)
	private String displayName;

	@Column(name = "avatar_url", length = 1024)
	private String avatarUrl;

	/** Public unique slug (lowercase), editable in the profile page. */
	@Column(name = "handle", length = 32)
	private String handle;

	/** Short public bio, editable in the profile page. */
	@Column(name = "bio", length = 280)
	private String bio;

	@Enumerated(EnumType.STRING)
	@Column(name = "role", nullable = false, length = 16)
	private Role role = Role.MEMBER;

	@Column(name = "created_at", nullable = false)
	private Instant createdAt;

	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	protected AppUser() {
	}

	public AppUser(String provider, String providerSubject, String email, String displayName, String avatarUrl) {
		this.provider = provider;
		this.providerSubject = providerSubject;
		this.email = email;
		this.displayName = displayName;
		this.avatarUrl = avatarUrl;
		this.emailVerified = !"password".equals(provider);
	}

	public static AppUser emailAccount(String email, String displayName, String passwordHash) {
		AppUser user = new AppUser("password", "email:" + email.toLowerCase(java.util.Locale.ROOT), email, displayName, null);
		user.passwordHash = passwordHash;
		user.emailVerified = false;
		return user;
	}

	public void setPasswordHash(String passwordHash) {
		this.passwordHash = passwordHash;
	}

	public void markEmailVerified() {
		this.emailVerified = true;
	}

	public boolean hasUsablePassword() {
		return passwordHash != null && !passwordHash.isBlank();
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

	/** Refreshes only the email on each sign-in; name/avatar are user-editable profile fields. */
	public void updateProfile(String email, String displayName, String avatarUrl) {
		if (email != null && !email.isBlank()) {
			this.email = email;
		}
	}

	public void setHandle(String handle) {
		this.handle = handle;
	}

	/** Applies the user-edited public profile (validated by ProfileService). */
	public void updateEditableProfile(String displayName, String handle, String bio, String avatarUrl) {
		this.displayName = displayName;
		this.handle = handle;
		this.bio = bio;
		this.avatarUrl = avatarUrl;
	}

	public UUID getId() {
		return id;
	}

	public String getProvider() {
		return provider;
	}

	public String getProviderSubject() {
		return providerSubject;
	}

	public String getEmail() {
		return email;
	}

	public String getPasswordHash() {
		return passwordHash;
	}

	public boolean isEmailVerified() {
		return emailVerified;
	}

	public String getDisplayName() {
		return displayName;
	}

	public String getAvatarUrl() {
		return avatarUrl;
	}

	public String getHandle() {
		return handle;
	}

	public String getBio() {
		return bio;
	}

	public Role getRole() {
		return role;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public Instant getUpdatedAt() {
		return updatedAt;
	}
}
