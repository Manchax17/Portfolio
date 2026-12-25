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

	@Column(name = "display_name", nullable = false, length = 120)
	private String displayName;

	@Column(name = "avatar_url", length = 1024)
	private String avatarUrl;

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

	/** Refreshes profile data from the provider on each sign-in. */
	public void updateProfile(String email, String displayName, String avatarUrl) {
		if (email != null && !email.isBlank()) {
			this.email = email;
		}
		if (displayName != null && !displayName.isBlank()) {
			this.displayName = displayName;
		}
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

	public String getDisplayName() {
		return displayName;
	}

	public String getAvatarUrl() {
		return avatarUrl;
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
