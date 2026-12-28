package dev.manchax17.portfolio.identity;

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
 * One authentication identity of an AppUser (Google subject or email
 * account). Uniqueness is (provider, provider_subject) — the same person
 * can hold several identities pointing at one account.
 */
@Entity
@Table(name = "user_identities", uniqueConstraints = {
		@UniqueConstraint(name = "uq_user_identities_provider_subject", columnNames = {"provider", "provider_subject"})
})
public class UserIdentity {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private AppUser user;

	@Column(name = "provider", nullable = false, length = 32)
	private String provider;

	@Column(name = "provider_subject", nullable = false, length = 255)
	private String providerSubject;

	@Column(name = "created_at", nullable = false)
	private Instant createdAt = Instant.now();

	protected UserIdentity() {
	}

	public UserIdentity(AppUser user, String provider, String providerSubject) {
		this.user = user;
		this.provider = provider;
		this.providerSubject = providerSubject;
	}

	public UUID getId() {
		return id;
	}

	public AppUser getUser() {
		return user;
	}

	public String getProvider() {
		return provider;
	}

	public String getProviderSubject() {
		return providerSubject;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}
}
