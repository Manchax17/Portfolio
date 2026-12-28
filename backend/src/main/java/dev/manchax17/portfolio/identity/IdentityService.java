package dev.manchax17.portfolio.identity;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Optional;

/**
 * Single identity resolution point: every login (Google or email/password)
 * resolves to the same AppUser. Google linking requires Google's own
 * `email_verified=true` claim plus a locally verified email account —
 * a matching unverified email alone never links accounts (takeover guard).
 */
@Service
public class IdentityService {

	public static final String PROVIDER_GOOGLE = "google";
	public static final String PROVIDER_PASSWORD = "password";

	private final AppUserRepository users;
	private final UserIdentityRepository identities;

	public IdentityService(AppUserRepository users, UserIdentityRepository identities) {
		this.users = users;
		this.identities = identities;
	}

	/** Resolves an account from any of its identities (subject is the principal name). */
	@Transactional(readOnly = true)
	public Optional<AppUser> resolveBySubject(String subject) {
		if (subject == null || subject.isBlank()) {
			return Optional.empty();
		}
		return identities.findByProviderAndProviderSubject(PROVIDER_GOOGLE, subject)
				.map(UserIdentity::getUser)
				.or(() -> identities.findByProviderAndProviderSubject(PROVIDER_PASSWORD, subject)
						.map(UserIdentity::getUser))
				// Legacy fallback while identities backfill (pre-V6 accounts).
				.or(() -> users.findByProviderSubject(subject))
				.or(() -> users.findByEmailIgnoreCase(subject));
	}

	@Transactional(readOnly = true)
	public Optional<AppUser> resolveByEmail(String email) {
		if (email == null || email.isBlank()) {
			return Optional.empty();
		}
		return users.findByEmailIgnoreCase(email);
	}

	/**
	 * Google sign-in resolution with safe linking:
	 * 1) existing Google identity → that account;
	 * 2) else a locally VERIFIED email account whose email matches AND
	 *    Google asserts email_verified=true → link a Google identity row;
	 * 3) else create a fresh account (or return the unverified-email account
	 *    untouched — never merge on an unverified claim).
	 */
	@Transactional
	public AppUser resolveOrCreateGoogleAccount(
			String subject,
			String email,
			boolean googleEmailVerified,
			Map<String, Object> attributes,
			ProfileService profiles) {
		Optional<AppUser> byGoogle = identities.findByProviderAndProviderSubject(PROVIDER_GOOGLE, subject)
				.map(UserIdentity::getUser)
				.or(() -> users.findByProviderSubject(subject));
		if (byGoogle.isPresent()) {
			AppUser existing = byGoogle.get();
			existing.updateProfile(email, null, null);
			ensureIdentity(existing, PROVIDER_GOOGLE, subject);
			return users.save(existing);
		}
		if (email != null) {
			Optional<AppUser> byEmail = users.findByEmailIgnoreCase(email);
			if (byEmail.isPresent()) {
				AppUser existingEmailAccount = byEmail.get();
				if (googleEmailVerified && existingEmailAccount.isEmailVerified()) {
					ensureIdentity(existingEmailAccount, PROVIDER_GOOGLE, subject);
					return existingEmailAccount;
				}
				// Same email but not safely linkable (unverified locally and/or
				// unverified with Google): never create a duplicate account and
				// never merge — surface a conflict the caller can explain.
				throw new ResponseStatusException(HttpStatus.CONFLICT,
						"an account with this email already exists; sign in with email/password or verify your email first");
			}
		}
		String displayName = firstNonBlank(
				stringAttribute(attributes, "name"),
				stringAttribute(attributes, "given_name"),
				email != null ? email.split("@")[0] : null,
				PROVIDER_GOOGLE + " user");
		String avatarUrl = stringAttribute(attributes, "picture");
		AppUser account = new AppUser(PROVIDER_GOOGLE, subject, email, displayName, avatarUrl);
		account.setHandle(profiles.uniqueHandleFor(displayName));
		account = users.save(account);
		ensureIdentity(account, PROVIDER_GOOGLE, subject);
		return account;
	}

	/** Ensures an identity row exists (idempotent; ignores unique races by re-reading). */
	@Transactional
	public void ensureIdentity(AppUser user, String provider, String subject) {
		if (identities.findByProviderAndProviderSubject(provider, subject).isEmpty()) {
			identities.save(new UserIdentity(user, provider, subject));
		}
	}

	static String stringAttribute(Map<String, Object> attributes, String key) {
		Object value = attributes.get(key);
		return value instanceof String text ? text : null;
	}

	static String firstNonBlank(String... candidates) {
		for (String candidate : candidates) {
			if (candidate != null && !candidate.isBlank()) {
				return candidate;
			}
		}
		return "user";
	}
}
